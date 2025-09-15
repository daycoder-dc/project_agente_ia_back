import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MaxLength } from "class-validator";

@ApiSchema({ name: "CrearProyectoRequest" })
export class CrearProyectoDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  nombre: string;
}
