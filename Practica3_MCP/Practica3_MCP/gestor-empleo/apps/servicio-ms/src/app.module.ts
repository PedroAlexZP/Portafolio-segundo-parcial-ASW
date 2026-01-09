import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicioEntity } from './domain/entities/servicio.entity';
import { ServicioCommandService } from './application/services/servicio-command.service';
import { ServicioMessageController } from './interface/controllers/servicio.message.controller';
import { DeadLetterReplayService } from './infrastructure/messaging/dead-letter-replay.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('SERVICIO_DB_HOST'),
        port: parseInt(configService.getOrThrow<string>('SERVICIO_DB_PORT'), 10),
        username: configService.getOrThrow<string>('SERVICIO_DB_USER'),
        password: configService.getOrThrow<string>('SERVICIO_DB_PASSWORD'),
        database: configService.getOrThrow<string>('SERVICIO_DB_NAME'),
        entities: [ServicioEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([ServicioEntity]),
  ],
  controllers: [ServicioMessageController],
  providers: [ServicioCommandService, DeadLetterReplayService],
})
export class AppModule {}
