import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "CrearModuloRequest" })
export class CrearModuloDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  schema: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  es_base: boolean;
}
