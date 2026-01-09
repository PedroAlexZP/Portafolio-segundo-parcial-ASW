import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebhookModule, WebhookReplayMessageController } from '@webhooks';
import { PostulacionEntity } from './domain/entities/postulacion.entity';
import { PostulacionCommandService } from './application/services/postulacion-command.service';
import { PostulacionMessageController } from './interface/controllers/postulacion.message.controller';
import {
  ProcessedWebhookEntity,
  WebhookDeliveryEntity,
  WebhookEventEntity,
  WebhookSubscriptionEntity,
} from '@webhooks';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ClientsModule.registerAsync([
      {
        name: 'USUARIO_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
            queue: configService.getOrThrow<string>(
              'RABBITMQ_QUEUE_USUARIO_COMMAND',
            ),
            queueOptions: {
              durable: true,
              arguments: {
                'x-dead-letter-exchange': '',
                'x-dead-letter-routing-key': configService.getOrThrow<string>(
                  'RABBITMQ_QUEUE_USUARIO_DLX',
                ),
              },
            },
            persistent: true,
          },
        }),
      },
    ]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('POSTULACION_DB_HOST'),
        port: parseInt(
          configService.getOrThrow<string>('POSTULACION_DB_PORT'),
          10,
        ),
        username: configService.getOrThrow<string>('POSTULACION_DB_USER'),
        password: configService.getOrThrow<string>('POSTULACION_DB_PASSWORD'),
        database: configService.getOrThrow<string>('POSTULACION_DB_NAME'),
        entities: [PostulacionEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forRootAsync({
      name: 'webhooks',
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.getOrThrow<string>('WEBHOOK_DB_URL'),
        entities: [
          WebhookSubscriptionEntity,
          WebhookEventEntity,
          WebhookDeliveryEntity,
          ProcessedWebhookEntity,
        ],
        synchronize: false,
      }),
    }),
    TypeOrmModule.forFeature([PostulacionEntity]),
    WebhookModule,
  ],
  controllers: [PostulacionMessageController, WebhookReplayMessageController],
  providers: [PostulacionCommandService],
})
export class AppModule {}
