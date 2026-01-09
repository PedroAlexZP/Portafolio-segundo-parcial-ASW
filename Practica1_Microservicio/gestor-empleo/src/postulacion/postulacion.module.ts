import { Module } from '@nestjs/common';
import { PostulacionService } from './postulacion.service';
import { PostulacionController } from './postulacion.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Postulacion } from './entities/postulacion.entity';
import { VacanteModule } from '../vacante/vacante.module';
import { Contrato } from '../contrato/entities/contrato.entity';
import { ContratoModule } from '../contrato/contrato.module';
import { SocketModule } from '../socket/socket.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([Postulacion]),
    VacanteModule,
    ContratoModule,
    SocketModule,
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
  ],
  controllers: [PostulacionController],
  providers: [PostulacionService],
  exports: [TypeOrmModule],
})
export class PostulacionModule {}
