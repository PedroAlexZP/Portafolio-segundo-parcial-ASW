import { Module } from '@nestjs/common';
import { CategoriaTrabajoService } from './categoria_trabajo.service';
import { CategoriaTrabajoResolver } from './categoria_trabajo.resolver';
import { HttpModule } from '@nestjs/axios';
@Module({
  imports: [HttpModule],
  providers: [CategoriaTrabajoResolver, CategoriaTrabajoService],
})
export class CategoriaTrabajoModule {}
