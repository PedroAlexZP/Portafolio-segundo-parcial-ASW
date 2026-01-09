import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostulacionApiModule } from './modules/postulacion/postulacion.module';
import { ServicioApiModule } from './modules/servicio/servicio.module';
import { UsuarioApiModule } from './modules/usuario/usuario.module';
import { VacanteModule } from '../../../src/vacante/vacante.module';
import { WebhookAdminModule } from './modules/webhook/webhook.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.getOrThrow<string>('SUPABASE_URL'),
        ssl: false,
        autoLoadEntities: true,
        synchronize: true,
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),
    PostulacionApiModule,
    ServicioApiModule,
    UsuarioApiModule,
    VacanteModule,
    WebhookAdminModule,
  ],
})
export class AppModule {}
