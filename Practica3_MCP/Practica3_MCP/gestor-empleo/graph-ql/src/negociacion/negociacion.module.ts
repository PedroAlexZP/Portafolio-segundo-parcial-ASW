import { Module } from '@nestjs/common';
import { NegociacionService } from './negociacion.service';
import { NegociacionResolver } from './negociacion.resolver';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [HttpModule],
  providers: [NegociacionResolver, NegociacionService],
})
export class NegociacionModule {}
