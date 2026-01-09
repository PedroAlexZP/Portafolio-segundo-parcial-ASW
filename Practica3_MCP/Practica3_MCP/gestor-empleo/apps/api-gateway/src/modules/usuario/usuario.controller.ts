import { Body, Controller, Post } from '@nestjs/common';
import { AuthResponse, UsuarioGatewayService } from './usuario.service';
import { RegisterRequestDto } from './dto/register-request.dto';
import { LoginRequestDto } from './dto/login-request.dto';

@Controller('auth')
export class UsuarioController {
  constructor(
    private readonly usuarioGateway: UsuarioGatewayService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterRequestDto): Promise<AuthResponse> {
    return this.usuarioGateway.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginRequestDto): Promise<AuthResponse> {
    return this.usuarioGateway.login(dto);
  }
}
