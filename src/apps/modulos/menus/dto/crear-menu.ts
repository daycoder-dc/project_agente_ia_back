import { IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class CrearMenu {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsInt()
  modulo_id: number;

  @IsOptional()
  @IsString()
  ruta: string;

  @IsOptional()
  @IsString()
  icono: string;

  @IsNotEmpty()
  @IsInt()
  orden: number;

  @IsNotEmpty()
  @IsInt()
  tipo_id: number;
}
