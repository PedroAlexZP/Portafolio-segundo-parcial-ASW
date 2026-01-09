import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { UsuarioController } from './usuario.controller';
import { UsuarioGatewayService } from './usuario.service';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: 'USUARIO_SERVICE',
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.RMQ,
          options: {
            urls: [configService.getOrThrow<string>('RABBITMQ_URI')],
            queue: configService.getOrThrow<string>(
              'RABBITMQ_QUEUE_USUARIO_COMMAND',
            ),
            queueOptions: {
              durable: true,
              arguments: {
                'x-dead-letter-exchange': '',
                'x-dead-letter-routing-key': configService.getOrThrow<string>(
                  'RABBITMQ_QUEUE_USUARIO_DLX',
                ),
              },
            },
            persistent: true,
          },
        }),
      },
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService): JwtModuleOptions => {
        const expiresInConfig = configService.get<string>('JWT_EXPIRES_IN');
        const parsedExpiresIn = Number(expiresInConfig);
        const expiresIn = Number.isFinite(parsedExpiresIn)
          ? parsedExpiresIn
          : 7200;

        return {
          secret: configService.getOrThrow<string>('JWT_SECRET'),
          signOptions: {
            expiresIn,
          },
        };
      },
    }),
  ],
  controllers: [UsuarioController],
  providers: [UsuarioGatewayService],
})
export class UsuarioApiModule {}
