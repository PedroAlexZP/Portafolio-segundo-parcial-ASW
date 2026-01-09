import { Module } from '@nestjs/common';
import { ContratoService } from './contrato.service';
import { ContratoResolver } from './contrato.resolver';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [HttpModule],
  providers: [ContratoResolver, ContratoService],
})
export class ContratoModule {}
