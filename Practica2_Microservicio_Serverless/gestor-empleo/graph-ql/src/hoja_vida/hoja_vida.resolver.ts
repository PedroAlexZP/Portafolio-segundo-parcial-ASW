import {
  Resolver,
  Query,
  Mutation,
  Args,
  InputType,
  Field,
} from '@nestjs/graphql';
import { HojaVidaService } from './hoja_vida.service';
import { HojaVida } from './entities/hoja_vida.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { CategoriaTrabajo } from '../categoria_trabajo/entities/categoria_trabajo.entity';

@InputType()
class HojaVidaInput {
  @Field()
  id_hojaVida: string;

  @Field()
  experiencia: string;

  @Field()
  descripcion: string;

  @Field()
  habilidades: string;

  @Field(() => [String], { nullable: true })
  usuario_id?: string[];

  @Field(() => [String], { nullable: true })
  categoria_trabajo_id?: string[];
}

@Resolver(() => HojaVida)
export class HojaVidaResolver {
  constructor(private readonly hojaVidaService: HojaVidaService) {}

  @Query(() => [HojaVida])
  findAll() {
    return this.hojaVidaService.findAll();
  }

  @Query(() => HojaVida, { nullable: true })
  findOne(@Args('id_hojaVida') id: string) {
    return this.hojaVidaService.findOne(id);
  }

  @Mutation(() => HojaVida)
  create(@Args('hojaVida') hojaVida: HojaVidaInput) {
    return this.hojaVidaService.create(hojaVida as unknown as HojaVida);
  }

  @Mutation(() => HojaVida, { nullable: true })
  update(
    @Args('id_hojaVida') id: string,
    @Args('hojaVida') hojaVida: HojaVidaInput,
  ) {
    const existing = this.hojaVidaService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, hojaVida);
    return this.hojaVidaService.update(id);
  }

  @Mutation(() => Boolean)
  remove(@Args('id_hojaVida') id: string) {
    return this.hojaVidaService.remove(id);
  }
}
