import { Injectable } from '@nestjs/common';
import { CreateContratoInput } from './dto/create-contrato.input';
import { UpdateContratoInput } from './dto/update-contrato.input';
import { Contrato } from './entities/contrato.entity';

@Injectable()
export class ContratoService {
  private contrato: Contrato[] = []
  create(contrato: Contrato): Contrato {
    this.contrato.push(contrato)
    return contrato
  }

  findAll(): Contrato[] {
    return this.contrato
  }

  findOne(id: string): Contrato | undefined {
    const ContratoIndex = this.contrato.find(c => c.id_contrato === id)
    if(!ContratoIndex) return undefined
    return ContratoIndex
  }

  update(id: string): Contrato | undefined {
    const ContratoIndex = this.contrato.findIndex(c => c.id_contrato === id)
    if(!ContratoIndex) return undefined

    const updateContrato = {
      ...this.contrato[ContratoIndex]
    }
    this.contrato[ContratoIndex] = updateContrato
    return updateContrato
  }

  remove(id: string): boolean | undefined {
    const ContratoIndex = this.contrato.findIndex(c => c.id_contrato === id)
    if(!ContratoIndex) return undefined
    this.contrato.splice(ContratoIndex, 1)
    return true
  }
}
