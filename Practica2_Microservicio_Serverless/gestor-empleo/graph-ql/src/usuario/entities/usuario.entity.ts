import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Vacante } from '../../vacante/entities/vacante.entity';
import { HojaVida } from '../../hoja_vida/entities/hoja_vida.entity';
import { Servicio } from '../../servicio/entities/servicio.entity';

@ObjectType()
export class Usuario {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_usuario: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  nombre: string;

  @Field(() => Int, { description: 'Example field (placeholder)' })
  edad: number;

  @Field(() => String, { description: 'Example field (placeholder)' })
  correo: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  password: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  rol: string;

  @Field(() => [Vacante], { nullable: true })
  vacantes?: Vacante[];

  @Field(() => HojaVida, { nullable: true })
  hojaVida?: HojaVida;

  @Field(() => [Servicio], { nullable: true })
  servicios?: Servicio[];
}
