import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { Usuario } from './entities/usuario.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly UsuarioRepo: Repository<Usuario>,
  ) {}

  async create(createUsuarioDto: CreateUsuarioDto) {
    const hashed = await bcrypt.hash(createUsuarioDto.password, 10);
    const nuevoUsuario = await this.UsuarioRepo.save({
      ...createUsuarioDto,
      password: hashed,
    });
    return nuevoUsuario;
  }

  async findAll(): Promise<Usuario[]> {
    return this.UsuarioRepo.find()
      .then((usuarios) => usuarios)
      .catch((error: unknown) => {
        if (error instanceof Error) {
          throw new Error('Error al obtener los usuarios: ' + error.message);
        }
        throw new Error('Error desconocido al obtener los usuarios');
      });
  }

  async findOne(id_usuario: string) {
    const usuario = await this.UsuarioRepo.findOneBy({ id_usuario });
    if (!usuario) {
      throw new NotFoundException('No se encontró el usuario');
    }
    return usuario;
  }

  update(
    id_usuario: string,
    updateUsuarioDto: UpdateUsuarioDto,
    callback: (err: any, result?: Usuario) => void,
  ) {
    this.UsuarioRepo.findOneBy({ id_usuario })
      .then((usuarioEncontrado) => {
        if (!usuarioEncontrado) {
          return callback(new NotFoundException('Usuario no encontrado'));
        }

        const usuarioActualizado = Object.assign(
          usuarioEncontrado,
          updateUsuarioDto,
        );

        this.UsuarioRepo.save(usuarioActualizado)
          .then((usuarioGuardado) => callback(null, usuarioGuardado))
          .catch((error) => callback(error));
      })
      .catch((error) => callback(error));
  }

  async remove(id_usuario: string) {
    const usuario = await this.findOne(id_usuario);
    return await this.UsuarioRepo.remove(usuario);
  }

  async findbyEmail(correo: string) {
    return await this.UsuarioRepo.findOne({ where: { correo } });
  }


  async convertirTrabajador(id_usuario: string){
    const usuario = await this.findOne(id_usuario);
    if(!usuario){
      console.log('Usuario no encontrado')
    }
    
    usuario.trabajador = true;

    await this.UsuarioRepo.save(usuario);

    return{
      message: 'Usuario convertido en trabajador correctamente',
      usuario,
    };
  }

  async findTrabajadores() {
    try {
      const trabajadores = await this.UsuarioRepo.find({
        where: { trabajador: true },
      });
      return trabajadores;
    } catch (error) {
      console.error('Error findTrabajadores:', error);
      throw new Error('Error al obtener trabajadores');
    }
  }
}
