import { Injectable } from '@nestjs/common';
import { CreateNegociacionInput } from './dto/create-negociacion.input';
import { UpdateNegociacionInput } from './dto/update-negociacion.input';
import { Negociacion } from './entities/negociacion.entity';

@Injectable()
export class NegociacionService {
  private negociacion: Negociacion[] = []
  create(negociacion: Negociacion): Negociacion {
    this.negociacion.push(negociacion)
    return negociacion
  }

  findAll(): Negociacion[] {
    return this.negociacion
  }

  findOne(id: string): Negociacion | undefined {
    const negociacionIndex = this.negociacion.find(n => n.idNegociacion === id)
    if(!negociacionIndex) return undefined
    return negociacionIndex
  }

  update(id: string): Negociacion | undefined {
    const negociacionIndex = this.negociacion.findIndex(n => n.idNegociacion === id)
    if(!negociacionIndex) return undefined

    const updateNegociacion = {
      ...this.negociacion[negociacionIndex]
    }
    this.negociacion[negociacionIndex] = updateNegociacion
    return updateNegociacion
  }

  remove(id: string): boolean | undefined {
    const negociacionIndex = this.negociacion.findIndex(n => n.idNegociacion === id)
    if(!negociacionIndex) return undefined
    this.negociacion.splice(negociacionIndex, 1)
    return true
  }
}
