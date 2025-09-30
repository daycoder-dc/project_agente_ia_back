import { IsNotEmpty, IsString, MaxLength } from "class-validator";

export class AuthUpdateDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(30)
  username: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  password: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  new_password: string;
}
