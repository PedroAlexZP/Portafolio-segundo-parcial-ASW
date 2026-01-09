import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import {
  WEBHOOK_DEAD_LETTER_QUEUE,
  WEBHOOK_DELIVERY_JOB,
  WEBHOOK_DELIVERY_QUEUE,
} from '../constants/webhook.constants';
import { WebhookDeliveryEntity } from '../entities/webhook-delivery.entity';
import { WebhookSubscriptionEntity } from '../entities/webhook-subscription.entity';
import { WebhookEventEntity } from '../entities/webhook-event.entity';

@Injectable()
export class WebhookReplayService {
  constructor(
    @InjectRepository(WebhookDeliveryEntity, 'webhooks')
    private readonly deliveries: Repository<WebhookDeliveryEntity>,
    @InjectRepository(WebhookSubscriptionEntity, 'webhooks')
    private readonly subscriptions: Repository<WebhookSubscriptionEntity>,
    @InjectRepository(WebhookEventEntity, 'webhooks')
    private readonly events: Repository<WebhookEventEntity>,
    @InjectQueue(WEBHOOK_DELIVERY_QUEUE)
    private readonly deliveryQueue: Queue,
    @InjectQueue(WEBHOOK_DEAD_LETTER_QUEUE)
    private readonly deadLetterQueue: Queue,
  ) {}

  async replayDelivery(deliveryId: number) {
    const delivery = await this.deliveries.findOne({ where: { id: deliveryId } });
    if (!delivery) {
      throw new NotFoundException('Delivery not found');
    }

    if (delivery.status !== 'failed') {
      throw new BadRequestException('Delivery is not in failed state');
    }

    const subscription = await this.subscriptions.findOne({
      where: { id: delivery.subscriptionId, isActive: true },
    });
    if (!subscription) {
      throw new NotFoundException('Subscription inactive or missing');
    }

    const event = await this.events.findOne({
      where: { eventId: delivery.eventId },
    });
    if (!event) {
      throw new NotFoundException('Event not found for delivery');
    }

    const nextAttempt = delivery.attemptNumber + 1;

    const dlqJobId = this.extractDlqJobId(delivery.errorMessage);
    if (dlqJobId) {
      const job = await this.deadLetterQueue.getJob(dlqJobId);
      if (job) {
        await job.remove();
      }
    }

    await this.deliveryQueue.add(
      WEBHOOK_DELIVERY_JOB,
      {
        subscriptionId: subscription.id,
        eventId: event.eventId,
        attempt: nextAttempt,
        replay: true,
      },
      {
        jobId: `${event.eventId}:${subscription.id}:replay:${Date.now()}`,
        removeOnComplete: true,
      },
    );

    delivery.status = 'pending';
    delivery.errorMessage = null;
    delivery.statusCode = null;
    delivery.durationMs = null;
    delivery.deliveredAt = new Date();
    delivery.attemptNumber = nextAttempt;
    await this.deliveries.save(delivery);

    return {
      deliveryId,
      replayed: true,
      nextAttempt,
    };
  }

  private extractDlqJobId(errorMessage?: string | null) {
    if (!errorMessage) {
      return null;
    }

    try {
      const parsed = JSON.parse(errorMessage) as { dlqJobId?: string };
      return typeof parsed.dlqJobId === 'string' ? parsed.dlqJobId : null;
    } catch (error) {
      return null;
    }
  }
}
