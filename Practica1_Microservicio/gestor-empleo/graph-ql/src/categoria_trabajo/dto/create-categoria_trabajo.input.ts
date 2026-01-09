import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateCategoriaTrabajoInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
