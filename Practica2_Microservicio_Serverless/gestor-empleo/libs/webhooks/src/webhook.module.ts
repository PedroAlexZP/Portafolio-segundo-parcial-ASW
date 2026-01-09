import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { BullModule } from '@nestjs/bull';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhookPublisherService } from './services/webhook-publisher.service';
import { WebhookSecurityService } from './services/webhook-security.service';
import { WebhookQueueProcessor } from './processors/webhook-queue.processor';
import { WebhookSubscriptionEntity } from './entities/webhook-subscription.entity';
import { WebhookEventEntity } from './entities/webhook-event.entity';
import { WebhookDeliveryEntity } from './entities/webhook-delivery.entity';
import { ProcessedWebhookEntity } from './entities/processed-webhook.entity';
import {
  WEBHOOK_DEAD_LETTER_QUEUE,
  WEBHOOK_DELIVERY_QUEUE,
} from './constants/webhook.constants';
import { WebhookReplayService } from './services/webhook-replay.service';

function parseRedisOptions(redisUrl: string) {
  const url = new URL(redisUrl);
  const port = url.port ? Number(url.port) : 6379;
  return {
    host: url.hostname,
    port,
    password: url.password || undefined,
    username: url.username || undefined,
  };
}

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: parseRedisOptions(config.getOrThrow<string>('REDIS_URL')),
      }),
    }),
    TypeOrmModule.forFeature(
      [
        WebhookSubscriptionEntity,
        WebhookEventEntity,
        WebhookDeliveryEntity,
        ProcessedWebhookEntity,
      ],
      'webhooks',
    ),
    BullModule.registerQueueAsync({
      name: WEBHOOK_DELIVERY_QUEUE,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: parseRedisOptions(config.getOrThrow<string>('REDIS_URL')),
        defaultJobOptions: {
          attempts: 1,
          removeOnFail: false,
        },
      }),
    }),
    BullModule.registerQueueAsync({
      name: WEBHOOK_DEAD_LETTER_QUEUE,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: parseRedisOptions(config.getOrThrow<string>('REDIS_URL')),
        defaultJobOptions: {
          attempts: 1,
          removeOnFail: false,
        },
      }),
    }),
  ],
  providers: [
    WebhookPublisherService,
    WebhookSecurityService,
    WebhookQueueProcessor,
    WebhookReplayService,
  ],
  exports: [WebhookPublisherService, WebhookReplayService],
})
export class WebhookModule {}
