import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const rabbitUri = process.env.RABBITMQ_URI;
  const queue = process.env.RABBITMQ_QUEUE_USUARIO_COMMAND;
  const dlx = process.env.RABBITMQ_QUEUE_USUARIO_DLX;

  if (!rabbitUri || !queue || !dlx) {
    throw new Error('Missing RabbitMQ configuration for usuario microservice');
  }

  const app = await NestFactory.createMicroservice(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: [rabbitUri],
      queue,
      queueOptions: {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': '',
          'x-dead-letter-routing-key': dlx,
        },
      },
      prefetchCount: 1,
      noAck: false,
    },
  });

  await app.listen();
}

bootstrap().catch((error) => {
  console.error('Usuario microservice bootstrap failed', error);
  process.exit(1);
});
