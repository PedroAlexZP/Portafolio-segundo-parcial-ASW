import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { lastValueFrom } from 'rxjs';
import { UsuarioPatterns } from '../../common/messaging/usuario.patterns';
import { RegisterRequestDto } from './dto/register-request.dto';
import { LoginRequestDto } from './dto/login-request.dto';
import { UsuarioPublicDto } from '@contracts';

export interface AuthResponse {
  access_token: string;
  user: UsuarioPublicDto;
}

@Injectable()
export class UsuarioGatewayService {
  constructor(
    @Inject('USUARIO_SERVICE') private readonly usuarioClient: ClientProxy,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterRequestDto): Promise<AuthResponse> {
    const user = await lastValueFrom(
      this.usuarioClient.send<UsuarioPublicDto>(UsuarioPatterns.create, dto),
    );

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginRequestDto): Promise<AuthResponse> {
    const user = await lastValueFrom(
      this.usuarioClient.send<UsuarioPublicDto>(
        UsuarioPatterns.validateCredentials,
        dto,
      ),
    );

    return this.buildAuthResponse(user);
  }

  async findByEmail(correo: string): Promise<UsuarioPublicDto> {
    return lastValueFrom(
      this.usuarioClient.send<UsuarioPublicDto>(UsuarioPatterns.findByEmail, {
        correo,
      }),
    );
  }

  private async buildAuthResponse(user: UsuarioPublicDto): Promise<AuthResponse> {
    const payload = { sub: user.id_usuario, rol: user.rol };
    const accessToken = await this.jwt.signAsync(payload);

    return {
      access_token: accessToken,
      user,
    };
  }
}
