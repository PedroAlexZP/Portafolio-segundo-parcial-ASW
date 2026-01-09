import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class RegisterRequestDto {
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
