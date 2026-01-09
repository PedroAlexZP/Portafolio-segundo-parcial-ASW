import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginRequestDto {
  @IsEmail()
  correo: string;

  @IsNotEmpty()
  @IsString()
  password: string;
}
