import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Negociacion } from '../../negociacion/entities/negociacion.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';

@ObjectType()
export class Servicio {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  id_servicio: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  nombre: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  estadoServicio: string;
  
  @Field(() => [Usuario], { description: 'Example field (placeholder)' })
  cliente: Usuario[];

  @Field(() => [Usuario], { description: 'Example field (placeholder)' })
  trabajador: Usuario[];

  @Field(() => [Negociacion], { description: 'Example field (placeholder)' })
  negociacion: Negociacion[];
}
