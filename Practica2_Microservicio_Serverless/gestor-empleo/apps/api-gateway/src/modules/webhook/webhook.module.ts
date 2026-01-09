import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WebhookController } from './webhook.controller';
import { WebhookAdminGatewayService } from './webhook.service';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'WEBHOOK_ADMIN_CLIENT',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
            queue: configService.getOrThrow<string>(
              'RABBITMQ_QUEUE_SERVICIO_COMMAND',
            ),
            queueOptions: {
              durable: true,
              arguments: {
                'x-dead-letter-exchange': '',
                'x-dead-letter-routing-key': configService.getOrThrow<string>(
                  'RABBITMQ_QUEUE_SERVICIO_DLX',
                ),
              },
            },
            persistent: true,
          },
        }),
      },
    ]),
  ],
  controllers: [WebhookController],
  providers: [WebhookAdminGatewayService],
})
export class WebhookAdminModule {}
