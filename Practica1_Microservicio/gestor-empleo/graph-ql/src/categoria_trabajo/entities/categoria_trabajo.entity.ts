import { ObjectType, Field, Int } from '@nestjs/graphql';
import { HojaVida } from '../../hoja_vida/entities/hoja_vida.entity';

@ObjectType()
export class CategoriaTrabajo {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_hojaVida: string;
  @Field(() => String, { description: 'Example field (placeholder)' })
  nombre_categoria: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  descripcion_categoria: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  sector: string;

  @Field(() => [HojaVida], { description: 'Example field (placeholder)' })
  hojasVida?: HojaVida[];
}
