import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateNegociacionInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
