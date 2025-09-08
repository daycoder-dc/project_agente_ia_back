import { IsArray, IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { Type } from "class-transformer";

@ApiSchema({ name: "CrearMenuRequest" })
export class CrearMenuDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  ruta: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  icono: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  orden: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  tipo_id: number;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  visible: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  base: boolean;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested()
  @Type(() => CrearMenuDto)
  submenus: CrearMenuDto[]
}
