import { Module } from '@nestjs/common';
import { VacanteService } from './vacante.service';
import { VacanteController } from './vacante.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Vacante } from './entities/vacante.entity';
import { CategoriaTrabajo } from '../categoria_trabajo/entities/categoria_trabajo.entity';
import { CategoriaTrabajoModule } from '../categoria_trabajo/categoria_trabajo.module';
import { HojaVida } from '../hoja-vida/entities/hoja-vida.entity';
import { Postulacion } from '../postulacion/entities/postulacion.entity';
import { Contrato } from '../contrato/entities/contrato.entity';
import { Servicio } from '../servicio/entities/servicio.entity';
import { Negociacion } from '../negociacion/entities/negociacion.entity';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Vacante,
      CategoriaTrabajo,
      HojaVida,
      Postulacion,
      Contrato,
      Servicio,
      Negociacion,
    ]), 
    CategoriaTrabajoModule,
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

  controllers: [VacanteController],
  providers: [VacanteService],
  exports: [TypeOrmModule],
})
export class VacanteModule {}
