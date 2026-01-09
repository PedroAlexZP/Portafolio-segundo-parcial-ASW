// dto usuarios

import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsInt,
  Min,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export class CreateUsuarioDto {
  @IsEmail()
  correo: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsOptional()
  @IsInt()
  @Min(18)
  edad?: number;

  @IsOptional()
  @IsBoolean()
  rol?: boolean;

  @IsOptional()
  @IsBoolean()
  trabajador?: boolean;
}
