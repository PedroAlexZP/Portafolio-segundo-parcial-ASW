import { Injectable } from '@nestjs/common';
import { CreateServicioInput } from './dto/create-servicio.input';
import { UpdateServicioInput } from './dto/update-servicio.input';
import { Servicio } from './entities/servicio.entity';

@Injectable()
export class ServicioService {
  private servicio: Servicio[] = []
  create(servicio: Servicio): Servicio {
    this.servicio.push(servicio)
    return servicio
  }

  findAll(): Servicio[] {
    return this.servicio
  }

  findOne(id: string): Servicio | undefined {
    const servicioIndex = this.servicio.find(s => s.id_servicio === id)
    if (!servicioIndex) return undefined
    return servicioIndex
  }

  update(id: string): Servicio | undefined {
    const servicioIndex = this.servicio.findIndex(s => s.id_servicio === id)
    if (!servicioIndex) return undefined;
    
    const updateServicio = {
      ...this.servicio[servicioIndex]
    }
    this.servicio[servicioIndex] = updateServicio
    return updateServicio
  }

  remove(id: string): boolean| undefined {
    const servicioIndex = this.servicio.findIndex(s => s.id_servicio === id)
    if (!servicioIndex) return undefined;
    this.servicio.splice(servicioIndex, 1)
    return true;
  }
}
