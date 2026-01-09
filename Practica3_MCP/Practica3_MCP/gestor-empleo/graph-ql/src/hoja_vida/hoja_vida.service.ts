import { Injectable } from '@nestjs/common';
import { CreateHojaVidaInput } from './dto/create-hoja_vida.input';
import { UpdateHojaVidaInput } from './dto/update-hoja_vida.input';
import { HojaVida } from './entities/hoja_vida.entity';

@Injectable()
export class HojaVidaService {
  private hojaVida: HojaVida[] = []
  create(hojavida: HojaVida): HojaVida {
    this.hojaVida.push(hojavida)
    return hojavida
  }

  findAll(): HojaVida[] {
    return this.hojaVida
  }

  findOne(id: string): HojaVida | undefined {
    const hojaVidaIndex = this.hojaVida.find(h => h.id_hojaVida === id)
    if(!hojaVidaIndex) return undefined
    return hojaVidaIndex
  }

  update(id: string): HojaVida | undefined {
    const hojaVidaIndex = this.hojaVida.findIndex(h => h.id_hojaVida === id)
    if(!hojaVidaIndex) return undefined

    const updateHoja ={
      ...this.hojaVida[hojaVidaIndex]
    }
    this.hojaVida[hojaVidaIndex] = updateHoja
    return updateHoja
    
  }

  remove(id: string): boolean | undefined {
    const hojaVidaIndex = this.hojaVida.findIndex(h => h.id_hojaVida === id)
    if(!hojaVidaIndex) return undefined

    this.hojaVida.splice(hojaVidaIndex, 1)
    return true;
  }
}
