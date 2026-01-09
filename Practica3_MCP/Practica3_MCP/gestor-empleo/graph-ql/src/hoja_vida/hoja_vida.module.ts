import { Module } from '@nestjs/common';
import { HojaVidaService } from './hoja_vida.service';
import { HojaVidaResolver } from './hoja_vida.resolver';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [HttpModule],
  providers: [HojaVidaResolver, HojaVidaService],
})
export class HojaVidaModule {}
