import { Module } from '@nestjs/common';
import { ContratoService } from './contrato.service';
import { ContratoController } from './contrato.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contrato } from './entities/contrato.entity';
import { Postulacion } from '../postulacion/entities/postulacion.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Contrato, Postulacion])],
  controllers: [ContratoController],
  providers: [ContratoService],
  exports: [TypeOrmModule],
})
export class ContratoModule {}
