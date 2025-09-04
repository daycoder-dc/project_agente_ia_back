import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { IsBoolean, IsOptional, IsString } from "class-validator";

@ApiSchema({ name: "EditarModuloRequest" })
export class EditarModuloDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  schema: string;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  es_base: boolean;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  habilitado: boolean;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  eliminado: boolean;
}
