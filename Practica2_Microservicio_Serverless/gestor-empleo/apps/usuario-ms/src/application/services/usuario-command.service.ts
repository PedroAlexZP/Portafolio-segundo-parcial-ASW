import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../../domain/entities/usuario.entity';
import { RegisterDto } from '../dto/register.dto';
import { LoginDto } from '../dto/login.dto';
import * as bcrypt from 'bcrypt';
import { UsuarioPublicDto } from '@contracts';

@Injectable()
export class UsuarioCommandService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

  async create(dto: RegisterDto): Promise<UsuarioPublicDto> {
    const existing = await this.findUserRecord(dto.correo);
    if (existing) {
      throw new ConflictException('EMAIL_ALREADY_REGISTERED');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const entity = this.usuarioRepository.create({
      correo: dto.correo,
      password: hashedPassword,
      nombre: dto.nombre,
      edad: dto.edad ?? null,
      rol: dto.rol ?? false,
      trabajador: dto.trabajador ?? false,
    });

    const saved = await this.usuarioRepository.save(entity);
    return this.toPublic(saved);
  }

  async findByEmail(correo: string): Promise<UsuarioPublicDto> {
    const user = await this.findUserRecord(correo);
    if (!user) {
      throw new NotFoundException('USER_NOT_FOUND');
    }
    return this.toPublic(user);
  }

  async findById(id: string): Promise<UsuarioPublicDto> {
    const user = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
    });

    if (!user) {
      throw new NotFoundException('USER_NOT_FOUND');
    }

    return this.toPublic(user);
  }

  async validateCredentials(dto: LoginDto): Promise<UsuarioPublicDto> {
    const user = await this.findUserRecord(dto.correo);
    if (!user) {
      throw new UnauthorizedException('INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('INVALID_CREDENTIALS');
    }

    return this.toPublic(user);
  }

  private async findUserRecord(correo: string) {
    return this.usuarioRepository.findOne({ where: { correo } });
  }

  private toPublic(user: UsuarioEntity): UsuarioPublicDto {
    const { password: _password, ...rest } = user;
    return rest;
  }
}
