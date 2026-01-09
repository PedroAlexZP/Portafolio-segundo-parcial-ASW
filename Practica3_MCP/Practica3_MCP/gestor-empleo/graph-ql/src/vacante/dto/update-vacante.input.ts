import { CreateVacanteInput } from './create-vacante.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateVacanteInput extends PartialType(CreateVacanteInput) {
  @Field(() => Int)
  id: number;
}
