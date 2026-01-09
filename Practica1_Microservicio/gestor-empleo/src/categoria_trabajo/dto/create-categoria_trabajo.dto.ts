import { IsString, MaxLength } from 'class-validator';

export class CreateCategoriaTrabajoDto {
  @IsString()
  @MaxLength(100)
  nombre: string;

  @IsString()
  @MaxLength(255)
  descripcion: string;

}
