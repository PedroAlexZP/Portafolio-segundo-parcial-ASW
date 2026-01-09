import { Resolver, Query, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { CategoriaTrabajoService } from './categoria_trabajo.service';
import { CategoriaTrabajo } from './entities/categoria_trabajo.entity';
import { HojaVida } from '../hoja_vida/entities/hoja_vida.entity';

@InputType()
class CategoriaTrabajoInput {
  @Field()
  id_hojaVida: string;

  @Field()
  nombre_categoria: string;

  @Field()
  descripcion_categoria: string;

  @Field()
  sector: string;

  @Field(() => [String], { nullable: true })
  hojasVida?: String[];
}

@Resolver(() => CategoriaTrabajo)
export class CategoriaTrabajoResolver {
  constructor(private readonly categoriaTrabajoService: CategoriaTrabajoService) {}

  @Query(() => [CategoriaTrabajo], { name: 'getCategoriasTrabajo' })
  findAll() {
    return this.categoriaTrabajoService.findAll();
  }

  @Query(() => CategoriaTrabajo, { name: 'getCategoriaTrabajo', nullable: true })
  findOne(@Args('id_hojaVida', { type: () => String }) id: string) {
    return this.categoriaTrabajoService.findOne(id);
  }

  @Mutation(() => CategoriaTrabajo, { name: 'createCategoriaTrabajo' })
  create(@Args('categoriaTrabajo') categoriaTrabajo: CategoriaTrabajoInput) {
    return this.categoriaTrabajoService.create(categoriaTrabajo as unknown as CategoriaTrabajo);
  }

  @Mutation(() => CategoriaTrabajo, { name: 'updateCategoriaTrabajo', nullable: true })
  update(
    @Args('id_hojaVida', { type: () => String }) id: string,
    @Args('categoriaTrabajo') categoriaTrabajo: CategoriaTrabajoInput
  ) {
    const existing = this.categoriaTrabajoService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, categoriaTrabajo);
    return this.categoriaTrabajoService.update(id);
  }

  @Mutation(() => Boolean, { name: 'removeCategoriaTrabajo' })
  remove(@Args('id_hojaVida', { type: () => String }) id: string) {
    return this.categoriaTrabajoService.remove(id);
  }
}
