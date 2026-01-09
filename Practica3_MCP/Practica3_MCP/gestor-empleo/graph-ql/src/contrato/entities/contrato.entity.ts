import { ObjectType, Field } from '@nestjs/graphql';
import { Postulacion } from '../../postulacion/entities/postulacion.entity';

@ObjectType()
export class Contrato {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_contrato: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  fecha_inicio: Date;

  @Field(() => String, { description: 'Example field (placeholder)' })
  fecha_final: Date;

  @Field(() => [Postulacion], { description: 'Example field (placeholder)' })
  postulacion: Postulacion[];
}
