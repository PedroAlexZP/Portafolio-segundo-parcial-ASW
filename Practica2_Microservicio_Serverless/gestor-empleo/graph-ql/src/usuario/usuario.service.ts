import { Injectable } from '@nestjs/common';
import { Usuario } from './entities/usuario.entity';

@Injectable()
export class UsuarioService {
  private usuario: Usuario[] = [];
  
  create(usuario: Usuario): Usuario {
    this.usuario.push(usuario);
    return usuario;
  }

  findAll(): Usuario[] {
    return this.usuario;
  }

  findOne(id: string): Usuario | undefined {
    const usuario = this.usuario.find(u =>u.id_usuario === id);
    if(!usuario){
      return undefined;
    }
    return usuario;
  }

  update(id: string): Usuario | undefined {
    const usuarioIndex = this.usuario.findIndex(u => u.id_usuario === id)
    if (!usuarioIndex) return undefined

    const updateUsuario = {
      ...this.usuario[usuarioIndex],
    };
    this.usuario[usuarioIndex] = updateUsuario;
    return updateUsuario
  }

  remove(id: string): boolean {
    const index = this.usuario.findIndex(u => u.id_usuario === id);
    if (index === -1) return false;
    this.usuario.splice(index, 1)
    return true;
  }
}
