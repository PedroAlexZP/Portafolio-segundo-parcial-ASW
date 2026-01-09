import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const rmqUrl = process.env.RABBITMQ_URI;
  const queue = process.env.RABBITMQ_QUEUE_POSTULACION_COMMAND;

  if (!rmqUrl || !queue) {
    throw new Error('RabbitMQ configuration missing for postulacion-ms');
  }

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [rmqUrl],
        queue,
        queueOptions: {
          durable: true,
          arguments: {
            'x-dead-letter-exchange': '',
            'x-dead-letter-routing-key':
              process.env.RABBITMQ_QUEUE_POSTULACION_DLX ?? 'postulacion.commands.dlx',
          },
        },
        prefetchCount: 1,
        noAck: false,
      },
    },
  );

  await app.listen();
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Postulación microservice failed to bootstrap', error);
  process.exit(1);
});
