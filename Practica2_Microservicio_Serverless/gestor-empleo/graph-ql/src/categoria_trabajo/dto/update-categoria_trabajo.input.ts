import { CreateCategoriaTrabajoInput } from './create-categoria_trabajo.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateCategoriaTrabajoInput extends PartialType(CreateCategoriaTrabajoInput) {
  @Field(() => Int)
  id: number;
}
