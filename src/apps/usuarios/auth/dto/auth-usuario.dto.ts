import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class AuthUsuarioDto {
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  correo: string;

  @IsNotEmpty()
  @IsString()
  password: string;
}
