import { CreateNegociacionInput } from './create-negociacion.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateNegociacionInput extends PartialType(CreateNegociacionInput) {
  @Field(() => Int)
  id: number;
}
