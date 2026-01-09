import { ObjectType, Field } from '@nestjs/graphql';
import { CategoriaTrabajo } from '../../categoria_trabajo/entities/categoria_trabajo.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';

@ObjectType()
export class HojaVida {
  @Field(() => String, { description: 'Example field (placeholder)' })
  id_hojaVida: string;

  @Field(() => [Usuario], { description: 'Example field (placeholder)' })
  usuario_id: Usuario[];

  @Field(() => String, { description: 'Example field (placeholder)' })
  experiencia: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  descripcion: string;

  @Field(() => String, { description: 'Example field (placeholder)' })
  habilidades: string;

  @Field(() => [CategoriaTrabajo], {
    description: 'Example field (placeholder)',
  })
  categoria_trabajo_id: CategoriaTrabajo[];
}
