import { IsBoolean, IsDateString, IsEmail, IsInt, IsNotEmpty, IsOptional,
IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

export class CrearDetallesUsuarioDto {
  @IsOptional()
  @IsBoolean()
  acpeta_terminos: boolean;

  @IsOptional()
  @IsDateString()
  fecha_verificacion: string;

  @IsOptional()
  @IsInt()
  intentos_fallidos: number;

  @IsOptional()
  @IsDateString()
  fecha_bloqueo: string;

  @IsOptional()
  @IsDateString()
  fecha_sesion: string;

  @IsOptional()
  @IsString()
  ip_sesion: string;

  @IsOptional()
  @IsBoolean()
  es_admin: boolean;

  @IsOptional()
  @IsBoolean()
  es_system: boolean;

  @IsOptional()
  @IsBoolean()
  tiene_dfa: boolean;
}

export class CrearUsuarioDto {
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  correo: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsOptional()
  @IsInt()
  estado_id: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => CrearDetallesUsuarioDto)
  detalles: CrearDetallesUsuarioDto;
}
