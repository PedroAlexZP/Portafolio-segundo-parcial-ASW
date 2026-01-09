import { ObjectType, Field } from '@nestjs/graphql';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Postulacion } from '../../postulacion/entities/postulacion.entity';

@ObjectType()
export class Vacante {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_vacante: string;

  @Field(() => [Usuario], { description: 'Example field (placeholder)' })
  usuario: Usuario[];

  @Field(() => String, { description: 'Example field (placeholder)' })
  descripcion: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  profesional: string;

  @Field(() => [Postulacion], { nullable: true })
  postulaciones?: Postulacion[];
}
