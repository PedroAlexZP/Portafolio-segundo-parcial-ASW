import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostulacionApiModule } from './modules/postulacion/postulacion.module';
import { ServicioApiModule } from './modules/servicio/servicio.module';
import { UsuarioApiModule } from './modules/usuario/usuario.module';
import { VacanteModule } from '../../../src/vacante/vacante.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'data/gestor-empleo.db',
      autoLoadEntities: true,
      synchronize: true,
    }),
    PostulacionApiModule,
    ServicioApiModule,
    UsuarioApiModule,
    VacanteModule,
  ],
})
export class AppModule {}
