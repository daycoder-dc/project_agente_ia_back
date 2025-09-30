import { IsArray, IsBoolean, IsInt, IsNotEmpty,
IsOptional,IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { Type } from "class-transformer";

@ApiSchema({ name: "EditarPermisoRequest" })
export class EditarPermisoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  id: number;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  visible: boolean;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  menu_id?: number;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  p_ver?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  p_crear?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  p_editar?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  p_eliminar?: boolean;
}

@ApiSchema({ name: "EditarRolRequest" })
export class EditarRolDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  es_admin?: boolean;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  habilitado?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  eliminado?: boolean;

  @ApiProperty({ type: [EditarPermisoDto]})
  @IsOptional()
  @IsArray()
  @ValidateNested()
  @Type(() => EditarPermisoDto)
  permisos?: EditarPermisoDto[];
}
