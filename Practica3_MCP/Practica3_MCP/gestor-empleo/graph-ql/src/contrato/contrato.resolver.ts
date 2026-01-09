import {
  Resolver,
  Query,
  Mutation,
  Args,
  InputType,
  Field,
} from '@nestjs/graphql';
import { ContratoService } from './contrato.service';
import { Contrato } from './entities/contrato.entity';
/* import type { Postulacion } from '../postulacion/entities/postulacion.entity'; */

@InputType()
class ContratoInput {
  @Field()
  id_contrato: string;

  @Field()
  fecha_inicio: string;

  @Field()
  fecha_final: string;

  @Field(() => [String], { nullable: true })
  postulacion?: string[];
}

@Resolver(() => Contrato)
export class ContratoResolver {
  constructor(private readonly contratoService: ContratoService) {}

  @Query(() => [Contrato], { name: 'getContratos' })
  findAll() {
    return this.contratoService.findAll();
  }

  @Query(() => Contrato, { name: 'getContrato', nullable: true })
  findOne(@Args('id_contrato', { type: () => String }) id: string) {
    return this.contratoService.findOne(id);
  }

  @Mutation(() => Contrato, { name: 'createContrato' })
  create(@Args('contrato') contrato: ContratoInput) {
    return this.contratoService.create(contrato as unknown as Contrato);
  }

  @Mutation(() => Contrato, { name: 'updateContrato', nullable: true })
  update(
    @Args('id_contrato', { type: () => String }) id: string,
    @Args('contrato') contrato: ContratoInput,
  ) {
    const existing = this.contratoService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, contrato);
    return this.contratoService.update(id);
  }

  @Mutation(() => Boolean, { name: 'removeContrato' })
  remove(@Args('id_contrato', { type: () => String }) id: string) {
    return this.contratoService.remove(id);
  }
}
