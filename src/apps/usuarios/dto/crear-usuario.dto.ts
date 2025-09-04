import { IsBoolean, IsDateString, IsEmail, IsInt,
IsNotEmpty, IsOptional,IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { Type } from "class-transformer";

@ApiSchema({ name: "CrearDetalleRequest" })
export class CrearDetallesUsuarioDto {
  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  acpeta_terminos: boolean;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  fecha_verificacion: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  intentos_fallidos: number;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  fecha_bloqueo: string;

  @ApiProperty()
  @IsOptional()
  @IsDateString()
  fecha_sesion: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  ip_sesion: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  es_admin: boolean;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  es_system: boolean;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  tiene_dfa: boolean;
}

@ApiSchema({ name: "CrearUsuarioRequest" })
export class CrearUsuarioDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  correo: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  estado_id: number;

  @ApiProperty({ type: () => CrearDetallesUsuarioDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => CrearDetallesUsuarioDto)
  detalles: CrearDetallesUsuarioDto;
}
