import { Injectable } from '@nestjs/common';
import { Vacante } from './entities/vacante.entity';

@Injectable()
export class VacanteService {
  private vacante: Vacante[] = [];
  create(vacante: Vacante): Vacante {
    this.vacante.push(vacante)
    return vacante
  }

  findAll(): Vacante[] {
    return this.vacante;
  }

  findOne(id: string): Vacante | undefined{
    const vacante = this.vacante.find(v => v.id_vacante === id)
    if(!vacante){
      return undefined;
    }
    return vacante;
  }

  update(id: string): Vacante | undefined {
    const vacanteIndex = this.vacante.findIndex(v =>v.id_vacante === id)
    if(!vacanteIndex){
      return undefined
    };
    const updateVacante = {
      ...this.vacante[vacanteIndex]
    };
    this.vacante[vacanteIndex] = updateVacante
    return updateVacante
  }

  remove(id: string): boolean | undefined{
    const vacanteIndex = this.vacante.findIndex(v =>v.id_vacante === id)
      if(!vacanteIndex){
      return undefined
    };
    this.vacante.splice(vacanteIndex, 1)
    return true;

  }
}
