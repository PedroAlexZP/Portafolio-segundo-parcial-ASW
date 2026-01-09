import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsNumber} from 'class-validator';

export class CreateVacanteDto {
  @IsNotEmpty()
  @IsString()
  descripcion: string;

  @IsOptional()
  @IsBoolean()
  profesional?: boolean;

  @IsNotEmpty()
  @IsString()
  usuario_id: string;

  @IsOptional()
  @IsNumber()
  categoria_id?: number;
}