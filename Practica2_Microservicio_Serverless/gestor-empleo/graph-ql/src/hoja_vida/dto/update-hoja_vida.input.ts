import { CreateHojaVidaInput } from './create-hoja_vida.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateHojaVidaInput extends PartialType(CreateHojaVidaInput) {
  @Field(() => Int)
  id: number;
}
