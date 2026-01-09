import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsuarioEntity } from './domain/entities/usuario.entity';
import { UsuarioCommandService } from './application/services/usuario-command.service';
import { UsuarioMessageController } from './interface/controllers/usuario.message.controller';
import { DeadLetterReplayService } from './infrastructure/messaging/dead-letter-replay.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('USUARIO_DB_HOST'),
        port: parseInt(configService.getOrThrow<string>('USUARIO_DB_PORT'), 10),
        username: configService.getOrThrow<string>('USUARIO_DB_USER'),
        password: configService.getOrThrow<string>('USUARIO_DB_PASSWORD'),
        database: configService.getOrThrow<string>('USUARIO_DB_NAME'),
        entities: [UsuarioEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([UsuarioEntity]),
  ],
  controllers: [UsuarioMessageController],
  providers: [UsuarioCommandService, DeadLetterReplayService],
})
export class AppModule {}
