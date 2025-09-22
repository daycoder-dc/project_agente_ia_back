import { IsArray, IsBoolean, IsInt, IsNotEmpty,
  IsOptional, IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { Type } from "class-transformer";

@ApiSchema({ name: "CreaPermisoRequest" })
export class CrearPermisoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  menu_id: number;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  visible: boolean;

  @ApiProperty({ default: false })
  @IsNotEmpty()
  @IsBoolean()
  p_ver: boolean;

  @ApiProperty({ default: false })
  @IsNotEmpty()
  @IsBoolean()
  p_crear: boolean;

  @ApiProperty({ default: false })
  @IsNotEmpty()
  @IsBoolean()
  p_editar: boolean;

  @ApiProperty({ default: false })
  @IsNotEmpty()
  @IsBoolean()
  p_eliminar: boolean;
}

@ApiSchema({ name: "CrearRolRequest" })
export class CrearRolDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  es_admin?: boolean;

  @ApiProperty({ type: [CrearPermisoDto]})
  @IsNotEmpty()
  @IsArray()
  @ValidateNested()
  @Type(() => CrearPermisoDto)
  permisos: CrearPermisoDto[];
}
