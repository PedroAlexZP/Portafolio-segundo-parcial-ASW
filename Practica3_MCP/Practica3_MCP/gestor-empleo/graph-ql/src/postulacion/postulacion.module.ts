import { Module } from '@nestjs/common';
import { PostulacionService } from './postulacion.service';
import { PostulacionResolver } from './postulacion.resolver';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [HttpModule],
  providers: [PostulacionResolver, PostulacionService],
})
export class PostulacionModule {}
