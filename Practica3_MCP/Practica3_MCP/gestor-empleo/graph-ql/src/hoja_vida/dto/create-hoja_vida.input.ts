import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateHojaVidaInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
