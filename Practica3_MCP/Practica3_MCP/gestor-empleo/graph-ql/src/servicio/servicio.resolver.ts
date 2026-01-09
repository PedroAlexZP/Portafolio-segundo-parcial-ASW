import { Resolver, Query, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { ServicioService } from './servicio.service';
import { Servicio } from './entities/servicio.entity';

@InputType()
class ServicioInput {
  @Field()
  id_servicio: string;

  @Field()
  nombre: string;

  @Field()
  estadoServicio: string;
}

@Resolver(() => Servicio)
export class ServicioResolver {
  constructor(private readonly servicioService: ServicioService) {}

  @Query(() => [Servicio])
  findAll() {
    return this.servicioService.findAll();
  }

  @Query(() => Servicio, { nullable: true })
  findOne(@Args('id_servicio') id: string) {
    return this.servicioService.findOne(id);
  }

  @Mutation(() => Servicio)
  create(@Args('servicio') servicio: ServicioInput) {
    return this.servicioService.create(servicio as Servicio);
  }

  @Mutation(() => Servicio, { nullable: true })
  update(@Args('id_servicio') id: string, @Args('servicio') servicio: ServicioInput) {
    const existing = this.servicioService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, servicio);
    return this.servicioService.update(id);
  }

  @Mutation(() => Boolean)
  remove(@Args('id_servicio') id: string) {
    return this.servicioService.remove(id);
  }
}
