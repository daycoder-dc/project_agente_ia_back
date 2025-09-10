import { IsEmail, IsInt, IsNotEmpty,IsNumberString, IsString, MaxLength} from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "CrearUsuarioRequest" })
export class CrearUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  nombres: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  apellidos: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumberString()
  @MaxLength(250)
  identificacion: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  @MaxLength(250)
  correo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  rol_id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  proyecto_id: number;

  @ApiProperty({ default: 1 })
  @IsNotEmpty()
  @IsInt()
  estado_id: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  sexo_id: number;
}
