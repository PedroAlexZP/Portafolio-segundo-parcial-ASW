import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreatePostulacionInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
