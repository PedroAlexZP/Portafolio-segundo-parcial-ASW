import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsuarioService } from '../usuario/usuario.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDTO } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private userService: UsuarioService,
    private jwt: JwtService,
  ) {}

  async Login(dto: LoginDTO) {
    const user = await this.userService.findbyEmail(dto.correo);

    if (!user) {
      throw new UnauthorizedException('Correo no encontrado');
    }

    const match = await bcrypt.compare(dto.password, user.password);
    if (!match) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }

    const payload = { id: user.id_usuario, rol: user.rol };

    return {
      access_token: await this.jwt.signAsync(payload),
      user,
    };
  }

  async Register(dto: LoginDTO) {
    const existingUser = await this.userService.findbyEmail(dto.correo);
    if (existingUser) {
      throw new UnauthorizedException('El correo ya está registrado');
    }
    const newUser = await this.userService.create({
      correo: dto.correo,
      password: dto.password,
      nombre: dto.correo.split('@')[0],
      rol: false,
      trabajador: false,
    });
    const payload = { id: newUser.id_usuario, rol: newUser.rol };
    return {
      access_token: await this.jwt.signAsync(payload),
      user: newUser,
    };
  }

}
