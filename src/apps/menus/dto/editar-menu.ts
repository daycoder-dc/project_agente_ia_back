import { IsBoolean, IsIn, IsInt, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "EditarMenuRequest" })
export class EditarMenuDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  modulo_id: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  ruta: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  icono: string;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  orden: number;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  tipo_id: number;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  eliminado: boolean;
}
