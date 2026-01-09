import { Module } from '@nestjs/common';
import { UsuarioModule } from './usuario/usuario.module';
import { VacanteModule } from './vacante/vacante.module';
import { ServicioModule } from './servicio/servicio.module';
import { PostulacionModule } from './postulacion/postulacion.module';
import { NegociacionModule } from './negociacion/negociacion.module';
import { HojaVidaModule } from './hoja-vida/hoja-vida.module';
import { ContratoModule } from './contrato/contrato.module';
import { CategoriaTrabajoModule } from './categoria_trabajo/categoria_trabajo.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './usuario/entities/usuario.entity';
import { Vacante } from './vacante/entities/vacante.entity';
import { Servicio } from './servicio/entities/servicio.entity';
import { Postulacion } from './postulacion/entities/postulacion.entity';
import { Negociacion } from './negociacion/entities/negociacion.entity';
import { HojaVida } from './hoja-vida/entities/hoja-vida.entity';
import { Contrato } from './contrato/entities/contrato.entity';
import { CategoriaTrabajo } from './categoria_trabajo/entities/categoria_trabajo.entity';
import { ConfigModule } from '@nestjs/config';
import { SocketModule } from './socket/socket.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.SUPABASE_URL,
      ssl: false,
      entities: [
        Usuario,
        Vacante,
        Servicio,
        Postulacion,
        Negociacion,
        HojaVida,
        Contrato,
        CategoriaTrabajo,
      ],
      synchronize: true,
      logging: true,
      retryAttempts: 5,
      retryDelay: 3000,
    }),
    SocketModule,
    UsuarioModule,
    VacanteModule,
    ServicioModule,
    PostulacionModule,
    NegociacionModule,
    HojaVidaModule,
    ContratoModule,
    CategoriaTrabajoModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
