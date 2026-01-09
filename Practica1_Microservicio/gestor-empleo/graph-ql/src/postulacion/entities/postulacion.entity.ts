import { ObjectType } from '@nestjs/graphql';
import { Field } from '@nestjs/graphql';
import { Contrato } from '../../contrato/entities/contrato.entity';
import { Vacante } from '../../vacante/entities/vacante.entity';

@ObjectType()
export class Postulacion {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_postulacion: string;

  @Field(() => [Vacante], { description: 'Example field (placeholder)' })
  vacante: Vacante[];

  @Field(() => String, { description: 'Example field (placeholder)' })
  estado_postulacion: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  fecha_postulacion: string;

  @Field(() => [Contrato], { nullable: true })
  contrato?: Contrato[];
}
