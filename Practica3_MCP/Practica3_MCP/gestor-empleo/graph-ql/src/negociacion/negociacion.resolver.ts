import { Resolver, Query, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { NegociacionService } from './negociacion.service';
import { Negociacion } from './entities/negociacion.entity';

@InputType()
class NegociacionInput {
  @Field()
  idNegociacion: string;

  @Field()
  diaTrabajo: string;

  @Field()
  horario: string;

  @Field()
  monto: string;

  @Field()
  ubicacion: string;
}

@Resolver(() => Negociacion)
export class NegociacionResolver {
  constructor(private readonly negociacionService: NegociacionService) {}

  @Query(() => [Negociacion])
  findAll() {
    return this.negociacionService.findAll();
  }

  @Query(() => Negociacion, { nullable: true })
  findOne(@Args('idNegociacion') id: string) {
    return this.negociacionService.findOne(id);
  }

  @Mutation(() => Negociacion)
  create(@Args('negociacion') negociacion: NegociacionInput) {
    return this.negociacionService.create(negociacion as Negociacion);
  }

  @Mutation(() => Negociacion, { nullable: true })
  update(@Args('idNegociacion') id: string, @Args('negociacion') negociacion: NegociacionInput) {
    const existing = this.negociacionService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, negociacion);
    return this.negociacionService.update(id);
  }

  @Mutation(() => Boolean)
  remove(@Args('idNegociacion') id: string) {
    return this.negociacionService.remove(id);
  }
}
