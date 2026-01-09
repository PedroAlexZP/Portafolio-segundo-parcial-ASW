import {
  Resolver,
  Query,
  Mutation,
  Args,
  InputType,
  Field,
} from '@nestjs/graphql';
import { VacanteService } from './vacante.service';
import { Vacante } from './entities/vacante.entity';
import { Usuario } from '../usuario/entities/usuario.entity';

@InputType()
class VacanteInput {
  @Field()
  id_vacante: string;

  @Field()
  descripcion: string;

  @Field()
  profesional: string;

  @Field(() => [String], { nullable: true })
  usuario?: string[];
}

@Resolver(() => Vacante)
export class VacanteResolver {
  constructor(private readonly vacanteService: VacanteService) {}

  @Query(() => [Vacante])
  findAll() {
    return this.vacanteService.findAll();
  }

  @Query(() => Vacante, { nullable: true })
  findOne(@Args('id_vacante') id: string) {
    return this.vacanteService.findOne(id);
  }

  @Mutation(() => Vacante)
  create(@Args('vacante') vacante: VacanteInput) {
    return this.vacanteService.create(vacante as unknown as Vacante);
  }

  @Mutation(() => Vacante, { nullable: true })
  update(
    @Args('id_vacante') id: string,
    @Args('vacante') vacante: VacanteInput,
  ) {
    const existing = this.vacanteService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, vacante);
    return this.vacanteService.update(id);
  }

  @Mutation(() => Boolean)
  remove(@Args('id_vacante') id: string) {
    return this.vacanteService.remove(id);
  }
}
