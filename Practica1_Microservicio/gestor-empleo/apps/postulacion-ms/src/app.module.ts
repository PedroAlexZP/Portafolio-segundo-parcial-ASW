import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostulacionEntity } from './domain/entities/postulacion.entity';
import { PostulacionCommandService } from './application/services/postulacion-command.service';
import { PostulacionMessageController } from './interface/controllers/postulacion.message.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('POSTULACION_DB_HOST'),
        port: parseInt(
          configService.getOrThrow<string>('POSTULACION_DB_PORT'),
          10,
        ),
        username: configService.getOrThrow<string>('POSTULACION_DB_USER'),
        password: configService.getOrThrow<string>('POSTULACION_DB_PASSWORD'),
        database: configService.getOrThrow<string>('POSTULACION_DB_NAME'),
        entities: [PostulacionEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([PostulacionEntity]),
  ],
  controllers: [PostulacionMessageController],
  providers: [PostulacionCommandService],
})
export class AppModule {}
