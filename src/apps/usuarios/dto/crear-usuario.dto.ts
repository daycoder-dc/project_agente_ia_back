import { IsEmail, IsInt, IsNotEmpty,IsNumberString, IsOptional, IsString, MaxLength} from "class-validator";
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
  @IsOptional()
  @IsInt()
  rol_id?: number;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  proyecto_id?: number;

  @ApiProperty({ default: 1 })
  @IsOptional()
  @IsInt()
  sexo_id?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  area_id: string | null;
}
