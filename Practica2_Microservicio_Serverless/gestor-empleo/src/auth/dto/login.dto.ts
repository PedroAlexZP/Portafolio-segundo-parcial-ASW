import { IsEmail, IsString } from "class-validator";

export class LoginDTO {
    @IsEmail()
    correo: string;

    @IsString()
    password: string;
}