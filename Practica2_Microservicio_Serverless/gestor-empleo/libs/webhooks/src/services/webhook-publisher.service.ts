import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { randomUUID } from 'crypto';
import {
  DEFAULT_WEBHOOK_VERSION,
  WEBHOOK_DELIVERY_JOB,
  WEBHOOK_DELIVERY_QUEUE,
} from '../constants/webhook.constants';
import { PublishWebhookDto } from '../dto/publish-webhook.dto';
import { WebhookEventEntity } from '../entities/webhook-event.entity';
import { WebhookSubscriptionEntity } from '../entities/webhook-subscription.entity';

@Injectable()
export class WebhookPublisherService {
  private readonly logger = new Logger(WebhookPublisherService.name);

  constructor(
    @InjectRepository(WebhookEventEntity, 'webhooks')
    private readonly events: Repository<WebhookEventEntity>,
    @InjectRepository(WebhookSubscriptionEntity, 'webhooks')
    private readonly subscriptions: Repository<WebhookSubscriptionEntity>,
    @InjectQueue(WEBHOOK_DELIVERY_QUEUE)
    private readonly deliveryQueue: Queue,
  ) {}

  async publish(dto: PublishWebhookDto) {
    const subscriptions = await this.subscriptions.find({
      where: { eventType: dto.event, isActive: true },
    });

    if (!subscriptions.length) {
      this.logger.debug(`No subscriptions for event ${dto.event}`);
      return { eventId: null, scheduled: 0 };
    }

    const eventId = randomUUID();

    const payload = {
      event: dto.event,
      version: DEFAULT_WEBHOOK_VERSION,
      id: eventId,
      idempotency_key: dto.idempotencyKey,
      timestamp: dto.timestamp,
      data: dto.data,
      metadata: {
        source: dto.metadata.source,
        environment: dto.metadata.environment,
        correlation_id: dto.metadata.correlationId,
      },
    };

    await this.events.save(
      this.events.create({
        eventId,
        eventType: dto.event,
        idempotencyKey: dto.idempotencyKey,
        payload,
        metadata: payload.metadata,
      }),
    );

    await Promise.all(
      subscriptions.map((subscription) =>
        this.deliveryQueue.add(
          WEBHOOK_DELIVERY_JOB,
          {
            eventId,
            subscriptionId: subscription.id,
            attempt: 1,
            replay: false,
          },
          {
            jobId: `${eventId}:${subscription.id}:1`,
            removeOnComplete: true,
          },
        ),
      ),
    );

    return { eventId, scheduled: subscriptions.length };
  }
}
