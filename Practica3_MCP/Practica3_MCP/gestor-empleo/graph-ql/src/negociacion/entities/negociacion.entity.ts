import { ObjectType, Field } from '@nestjs/graphql';
import { Servicio } from '../../servicio/entities/servicio.entity';

@ObjectType()
export class Negociacion {
  @Field(() => String, { description: 'Example field (placeholder)' })
  idNegociacion: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  diaTrabajo: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  horario: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  monto: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  ubicacion: string;

  @Field(() => [Servicio], { description: 'Example field (placeholder)' })
  servicio: Servicio[]
}
