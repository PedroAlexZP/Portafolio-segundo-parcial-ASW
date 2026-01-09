import { Module } from '@nestjs/common';
import { UsuarioService } from './usuario.service';
import { UsuarioResolver } from './usuario.resolver';
import { HttpModule } from '@nestjs/axios';
HttpModule
@Module({
  imports: [HttpModule],
  providers: [UsuarioResolver, UsuarioService],
})
export class UsuarioModule {}
