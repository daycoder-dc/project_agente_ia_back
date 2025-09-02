import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CrearModulo {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsString()
  schema: string;

  @IsOptional()
  @IsBoolean()
  es_base: boolean;
}
