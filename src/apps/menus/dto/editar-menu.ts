import { IsBoolean, IsInt, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "EditarMenuRequest" })
export class EditarMenuDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  ruta?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  icono?: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  orden?: number;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  tipo_id?: number;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  visible?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  base?: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  eliminado?: boolean;
}
