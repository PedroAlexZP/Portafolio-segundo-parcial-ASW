import { CreatePostulacionInput } from './create-postulacion.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdatePostulacionInput extends PartialType(CreatePostulacionInput) {
  @Field(() => Int)
  id: number;
}
