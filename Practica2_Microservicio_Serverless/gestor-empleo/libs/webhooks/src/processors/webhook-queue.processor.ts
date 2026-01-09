import { HttpService } from '@nestjs/axios';
import { InjectQueue, Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { lastValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { performance } from 'perf_hooks';
import type { Queue } from 'bull';
import {
  DEFAULT_BACKOFF_MS,
  WEBHOOK_DELIVERY_JOB,
  WEBHOOK_DELIVERY_QUEUE,
  WEBHOOK_DEAD_LETTER_QUEUE,
} from '../constants/webhook.constants';
import { WebhookDeliveryEntity } from '../entities/webhook-delivery.entity';
import { WebhookSubscriptionEntity } from '../entities/webhook-subscription.entity';
import { WebhookEventEntity } from '../entities/webhook-event.entity';
import { WebhookSecurityService } from '../services/webhook-security.service';

interface DeliveryJobData {
  eventId: string;
  subscriptionId: number;
  attempt: number;
  replay: boolean;
}

@Processor(WEBHOOK_DELIVERY_QUEUE)
export class WebhookQueueProcessor {
  private readonly logger = new Logger(WebhookQueueProcessor.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly security: WebhookSecurityService,
    private readonly config: ConfigService,
    @InjectRepository(WebhookSubscriptionEntity, 'webhooks')
    private readonly subscriptions: Repository<WebhookSubscriptionEntity>,
    @InjectRepository(WebhookEventEntity, 'webhooks')
    private readonly events: Repository<WebhookEventEntity>,
    @InjectRepository(WebhookDeliveryEntity, 'webhooks')
    private readonly deliveries: Repository<WebhookDeliveryEntity>,
    @InjectQueue(WEBHOOK_DELIVERY_QUEUE)
    private readonly deliveryQueue: Queue<DeliveryJobData>,
    @InjectQueue(WEBHOOK_DEAD_LETTER_QUEUE)
    private readonly deadLetterQueue: Queue<DeliveryJobData>,
  ) {}

  @Process(WEBHOOK_DELIVERY_JOB)
  async handleDelivery(job: { data: DeliveryJobData }) {
    const { eventId, subscriptionId, attempt, replay } = job.data;

    const subscription = await this.subscriptions.findOne({
      where: { id: subscriptionId },
    });
    if (!subscription || !subscription.isActive) {
      this.logger.warn(
        `Subscription ${subscriptionId} inactive, skipping delivery for event ${eventId}`,
      );
      return;
    }

    const event = await this.events.findOne({ where: { eventId } });
    if (!event) {
      this.logger.error(`Event ${eventId} not found`);
      return;
    }

    const payload = event.payload;
    const timestampHeader = this.security.generateTimestamp();
    const signature = this.security.generateSignature(payload, subscription.secret);

    const started = performance.now();
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Timestamp': timestampHeader,
        'X-Webhook-Event': event.eventType,
        'X-Webhook-Id': event.eventId,
        'X-Webhook-Idempotency-Key': event.idempotencyKey,
        'X-Webhook-Delivery-Attempt': attempt.toString(),
        'X-Webhook-Replay': replay ? '1' : '0',
      };

      const supabaseApiKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY_LOCAL')
        ?? this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY')
        ?? this.config.get<string>('SUPABASE_ANON_KEY');

      if (supabaseApiKey && subscription.url.includes('.supabase.co')) {
        headers.apikey = supabaseApiKey;
        headers.Authorization = `Bearer ${supabaseApiKey}`;
      }

      const response = await lastValueFrom(
        this.httpService.post(subscription.url, payload, {
          headers,
          timeout: 10_000,
        }),
      );

      await this.deliveries.save(
        this.deliveries.create({
          subscriptionId,
          eventId,
          attemptNumber: attempt,
          statusCode: response.status,
          status: 'success',
          errorMessage: null,
          durationMs: Math.round(performance.now() - started),
        }),
      );

      await this.events.update(
        { id: event.id },
        { processedAt: new Date() },
      );

      await this.subscriptions.update(
        { id: subscription.id },
        { lastTriggeredAt: new Date() },
      );
    } catch (error) {
      const err = error as { response?: { status?: number; data?: unknown }; message: string };
      const statusCode = err.response?.status ?? null;
      const errorMessage = err.response?.data
        ? JSON.stringify(err.response.data)
        : err.message;

      const deliveryRecord = await this.deliveries.save(
        this.deliveries.create({
          subscriptionId,
          eventId,
          attemptNumber: attempt,
          statusCode,
          status: 'failed',
          errorMessage,
          durationMs: Math.round(performance.now() - started),
        }),
      );

      const subscriptionDelays = this.resolveBackoff(subscription.retryConfig);
      const maxAttempts = subscription.retryConfig?.['max_attempts']
        ? Number(subscription.retryConfig['max_attempts'])
        : subscriptionDelays.length + 1;

      if (attempt >= maxAttempts) {
        this.logger.error(
          `Delivery for event ${eventId} reached max attempts (${maxAttempts}). Sent to DLQ.`,
        );

        const dlqJob = await this.deadLetterQueue.add(
          WEBHOOK_DELIVERY_JOB,
          {
            eventId,
            subscriptionId,
            attempt,
            replay: false,
          },
          {
            jobId: `${eventId}:${subscriptionId}:dlq:${Date.now()}`,
            removeOnComplete: false,
          },
        );

        await this.deliveries.update(
          { id: deliveryRecord.id },
          {
            errorMessage: JSON.stringify({
              reason: errorMessage,
              dlqJobId: dlqJob.id,
            }),
          },
        );
        return;
      }

      const nextAttempt = attempt + 1;
      const delay = subscriptionDelays[attempt - 1] ?? subscriptionDelays.at(-1)!;

      await this.deliveries.save(
        this.deliveries.create({
          subscriptionId,
          eventId,
          attemptNumber: nextAttempt,
          status: 'pending',
          statusCode: null,
          errorMessage: null,
          durationMs: null,
        }),
      );

      await this.deliveryQueue.add(
        WEBHOOK_DELIVERY_JOB,
        {
          eventId,
          subscriptionId,
          attempt: nextAttempt,
          replay,
        },
        {
          delay,
          jobId: `${eventId}:${subscriptionId}:${nextAttempt}`,
          removeOnComplete: true,
        },
      );
    }
  }

  private resolveBackoff(config?: Record<string, unknown>) {
    if (!config) {
      return DEFAULT_BACKOFF_MS;
    }

    const maxAttempts = typeof config['max_attempts'] === 'number' ? config['max_attempts'] : 6;
    const initialDelay = typeof config['initial_delay_ms'] === 'number'
      ? config['initial_delay_ms']
      : 60_000;

    const backoff: number[] = [];
    for (let attempt = 0; attempt < maxAttempts - 1; attempt += 1) {
      const defaultValue = DEFAULT_BACKOFF_MS[attempt] ?? DEFAULT_BACKOFF_MS.at(-1)!;
      const multiplier = attempt === 0 ? 1 : Math.pow(2, attempt);
      const computed = config['backoff_type'] === 'exponential'
        ? initialDelay * multiplier
        : defaultValue;
      backoff.push(Math.max(computed, defaultValue));
    }

    return backoff;
  }
}
