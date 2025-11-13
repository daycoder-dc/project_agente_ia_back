import { IsBoolean, IsEmail, IsInt, IsNumberString,
  IsOptional, IsString, MaxLength } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "EditarUsuarioRequest" })
export class EditarUsuarioDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @MaxLength(250)
  nombres?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @MaxLength(250)
  apellidos?: string;

  @ApiProperty()
  @IsOptional()
  @IsNumberString()
  @MaxLength(250)
  identificacion?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @IsEmail()
  correo?: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  rol_id?: number;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  proyecto_id?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  area_id: string | null;

  @ApiProperty({ default: 1 })
  @IsOptional()
  @IsInt()
  estado_id?: number;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  sexo_id: number;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  habilitado?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  eliminado?: boolean;
}
