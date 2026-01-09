import { Injectable } from '@nestjs/common';
import { CreatePostulacionInput } from './dto/create-postulacion.input';
import { UpdatePostulacionInput } from './dto/update-postulacion.input';
import { Postulacion } from './entities/postulacion.entity';

@Injectable()
export class PostulacionService {
  private postulacion: Postulacion[] = []
  create(postulacion: Postulacion): Postulacion {
    this.postulacion.push(postulacion)
    return postulacion
  }

  findAll(): Postulacion[] {
    return this.postulacion
  }

  findOne(id: string): Postulacion | undefined {
    const postulacionIndex = this.postulacion.find(p => p.id_postulacion === id)
    if(!postulacionIndex) return undefined
    return postulacionIndex;
  }

  update(id: string): Postulacion | undefined {
    const postulacionIndex = this.postulacion.findIndex(p => p.id_postulacion === id)
    if(!postulacionIndex) return undefined
    
    const updatePostulacion = {
      ...this.postulacion[postulacionIndex]
    }
    this.postulacion[postulacionIndex] = updatePostulacion
    return updatePostulacion
  }

  remove(id: string): boolean | undefined{
    const postulacionIndex = this.postulacion.findIndex(p => p.id_postulacion === id)
    if(!postulacionIndex) return undefined
    this.postulacion.slice(postulacionIndex, 1)
    return true
  }
}
