import { Module } from '@nestjs/common';
import { VacanteService } from './vacante.service';
import { VacanteResolver } from './vacante.resolver';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  providers: [VacanteResolver, VacanteService],
})
export class VacanteModule {}
