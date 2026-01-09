import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreateServicioDto {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsString()
  clienteId: string;

  @IsOptional()
  @IsString()
  trabajadorId?: string;

  @IsNotEmpty()
  @IsString()
  estadoServicio: string;
}
