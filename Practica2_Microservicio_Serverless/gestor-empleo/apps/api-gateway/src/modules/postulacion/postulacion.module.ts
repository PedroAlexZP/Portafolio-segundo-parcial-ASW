import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostulacionController } from './postulacion.controller';
import { PostulacionGatewayService } from './postulacion.service';
import { Vacante } from '../../../../../src/vacante/entities/vacante.entity';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'POSTULACION_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
            queue: configService.getOrThrow<string>(
              'RABBITMQ_QUEUE_POSTULACION_COMMAND',
            ),
            queueOptions: {
              durable: true,
              arguments: {
                'x-dead-letter-exchange': '',
                'x-dead-letter-routing-key': configService.getOrThrow<string>(
                  'RABBITMQ_QUEUE_POSTULACION_DLX',
                ),
              },
            },
            persistent: true,
          },
        }),
      },
    ]),
    TypeOrmModule.forFeature([Vacante]),
  ],
  controllers: [PostulacionController],
  providers: [PostulacionGatewayService],
})
export class PostulacionApiModule {}
