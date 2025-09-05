import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "CrearMenuRequest" })
export class CrearMenuDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsNotEmpty()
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
  @IsNotEmpty()
  @IsInt()
  orden: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsInt()
  tipo_id: number;
}
