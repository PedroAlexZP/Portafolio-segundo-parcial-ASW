import { Resolver, Query, Mutation, Args, InputType, Field } from '@nestjs/graphql';
import { PostulacionService } from './postulacion.service';
import { Postulacion } from './entities/postulacion.entity';
import { Vacante } from '../vacante/entities/vacante.entity';

@InputType()
class PostulacionInput {
  @Field()
  id_postulacion: string;

  @Field()
  estado_postulacion: string;

  @Field()
  fecha_postulacion: string;

  @Field(() => [String], { nullable: true })
  vacante?: String[];
}

@Resolver(() => Postulacion)
export class PostulacionResolver {
  constructor(private readonly postulacionService: PostulacionService) {}

  @Query(() => [Postulacion], { name: 'getPostulaciones' })
  findAll() {
    return this.postulacionService.findAll();
  }

  @Query(() => Postulacion, { name: 'getPostulacion', nullable: true })
  findOne(@Args('id_postulacion', { type: () => String }) id: string) {
    return this.postulacionService.findOne(id);
  }

  @Mutation(() => Postulacion, { name: 'createPostulacion' })
  create(@Args('postulacion') postulacion: PostulacionInput) {
    return this.postulacionService.create(postulacion as unknown as Postulacion);
  }

  @Mutation(() => Postulacion, { name: 'updatePostulacion', nullable: true })
  update(
    @Args('id_postulacion', { type: () => String }) id: string,
    @Args('postulacion') postulacion: PostulacionInput
  ) {
    const existing = this.postulacionService.findOne(id);
    if (!existing) return undefined;
    Object.assign(existing, postulacion);
    return this.postulacionService.update(id);
  }

  @Mutation(() => Boolean, { name: 'removePostulacion' })
  remove(@Args('id_postulacion', { type: () => String }) id: string) {
    return this.postulacionService.remove(id);
  }
}
