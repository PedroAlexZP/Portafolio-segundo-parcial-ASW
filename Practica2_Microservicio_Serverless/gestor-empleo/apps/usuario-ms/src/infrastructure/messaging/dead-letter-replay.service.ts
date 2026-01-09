import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Channel, Connection, ConsumeMessage, connect } from 'amqplib';

@Injectable()
export class DeadLetterReplayService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DeadLetterReplayService.name);
  private connection: Connection | null = null;
  private channel: Channel | null = null;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    const uri = this.configService.get<string>('RABBITMQ_URI');
    if (!uri) {
      this.logger.warn('RABBITMQ_URI is not defined. DLX replay disabled.');
      return;
    }

    this.connection = await connect(uri);
    this.channel = await this.connection.createChannel();

    const commandQueue = this.configService.getOrThrow<string>(
      'RABBITMQ_QUEUE_USUARIO_COMMAND',
    );
    const dlq = this.configService.getOrThrow<string>(
      'RABBITMQ_QUEUE_USUARIO_DLX',
    );
    const replayQueue = this.configService.getOrThrow<string>(
      'RABBITMQ_REPLAY_QUEUE_USUARIO',
    );
    const maxAttempts = Number(
      this.configService.get<string>('RABBITMQ_RETRY_MAX') ?? '5',
    );
    const replayTtl = Number(
      this.configService.get<string>('RABBITMQ_REPLAY_TTL') ?? '30000',
    );

    await this.channel.assertQueue(commandQueue, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': '',
        'x-dead-letter-routing-key': dlq,
      },
    });

    await this.channel.assertQueue(dlq, {
      durable: true,
    });

    await this.channel.assertQueue(replayQueue, {
      durable: true,
      arguments: {
        'x-message-ttl': replayTtl,
        'x-dead-letter-exchange': '',
        'x-dead-letter-routing-key': commandQueue,
      },
    });

    await this.channel.consume(
      dlq,
      async (message) => {
        if (!message) return;
        await this.handleDeadLetter(message, replayQueue, maxAttempts);
      },
      { noAck: false },
    );

    this.logger.log(
      `Dead-letter replay configured (dlq=${dlq}, replay=${replayQueue}, ttl=${replayTtl}ms, maxAttempts=${maxAttempts})`,
    );
  }

  async onModuleDestroy() {
    await this.channel?.close().catch((err) =>
      this.logger.error(`Error closing channel: ${err.message}`, err.stack),
    );
    await this.connection?.close().catch((err) =>
      this.logger.error(`Error closing connection: ${err.message}`, err.stack),
    );
  }

  private async handleDeadLetter(
    message: ConsumeMessage,
    replayQueue: string,
    maxAttempts: number,
  ) {
    if (!this.channel) {
      return;
    }

    const deaths = (message.properties.headers?.['x-death'] ?? []) as Array<{
      queue?: string;
      count?: number;
    }>;
    const previousCount =
      deaths.length > 0 && typeof deaths[0]?.count === 'number'
        ? deaths[0].count
        : 0;
    const currentAttempt = previousCount + 1;

    if (currentAttempt > maxAttempts) {
      this.logger.warn(
        `Message dropped after ${currentAttempt - 1} attempts: ${message.fields.routingKey}`,
      );
      this.channel.ack(message);
      return;
    }

    try {
      this.channel.sendToQueue(replayQueue, message.content, {
        headers: message.properties.headers,
        persistent: true,
        contentType: message.properties.contentType,
        contentEncoding: message.properties.contentEncoding,
      });
      this.channel.ack(message);
      this.logger.warn(
        `Dead-letter message scheduled for replay attempt ${currentAttempt}`,
      );
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Failed to forward message to replay queue: ${err.message}`,
        err.stack,
      );
      this.channel.nack(message, false, false);
    }
  }
}
