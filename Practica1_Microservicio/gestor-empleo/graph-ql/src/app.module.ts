import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuarioModule } from './usuario/usuario.module';
import { ContratoModule } from './contrato/contrato.module';
import { CategoriaTrabajoModule } from './categoria_trabajo/categoria_trabajo.module';
import { HojaVidaModule } from './hoja_vida/hoja_vida.module';
import { ServicioModule } from './servicio/servicio.module';
import { PostulacionModule } from './postulacion/postulacion.module';
import { NegociacionModule } from './negociacion/negociacion.module';
import { VacanteModule } from './vacante/vacante.module';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { HttpModule } from '@nestjs/axios';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';

@Module({
  imports: [
    HttpModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      autoSchemaFile: true
    }),
    UsuarioModule, 
    ContratoModule, 
    CategoriaTrabajoModule, 
    HojaVidaModule, 
    ServicioModule, 
    PostulacionModule, 
    NegociacionModule, 
    VacanteModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
