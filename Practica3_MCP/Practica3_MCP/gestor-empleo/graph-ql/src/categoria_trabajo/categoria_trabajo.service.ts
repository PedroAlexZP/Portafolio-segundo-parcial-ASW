import { Injectable } from '@nestjs/common';
import { CreateCategoriaTrabajoInput } from './dto/create-categoria_trabajo.input';
import { UpdateCategoriaTrabajoInput } from './dto/update-categoria_trabajo.input';
import { CategoriaTrabajo } from './entities/categoria_trabajo.entity';

@Injectable()
export class CategoriaTrabajoService {
  private categoriaTrabajo: CategoriaTrabajo[] = []
  create(categoriaTrabajo: CategoriaTrabajo): CategoriaTrabajo {
    this.categoriaTrabajo.push(categoriaTrabajo)
    return categoriaTrabajo
  }

  findAll(): CategoriaTrabajo[] {
    return this.categoriaTrabajo
  }

  findOne(id: string): CategoriaTrabajo | undefined {
    const categoriaIndex = this.categoriaTrabajo.find(categoria => categoria.id_hojaVida === id)
    if(!categoriaIndex) return undefined
    return categoriaIndex

  }

  update(id: string): CategoriaTrabajo | undefined {
    const categoriaIndex = this.categoriaTrabajo.findIndex(categoria => categoria.id_hojaVida === id)
    if(!categoriaIndex) return undefined

    const updateCategoria ={
      ...this.categoriaTrabajo[categoriaIndex]
    }
    this.categoriaTrabajo[categoriaIndex] = updateCategoria
    return updateCategoria
  }

  remove(id: string): boolean | undefined {
    const categoriaIndex = this.categoriaTrabajo.findIndex(categoria => categoria.id_hojaVida === id)
    if(!categoriaIndex) return undefined
    this.categoriaTrabajo.splice(categoriaIndex, 1)
    return true
  }
}
