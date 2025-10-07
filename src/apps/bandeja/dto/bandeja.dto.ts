import { IsInt, IsNotEmpty, IsString } from "class-validator";
import { ApiProperty, ApiSchema } from "@nestjs/swagger";

@ApiSchema({ name: "BandejaResponse" })
export class BandejaDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  rad_open: string;

  @ApiProperty()
  rad_mercurio: string;

  @ApiProperty()
  asunto: string;

  @ApiProperty()
  tipo_pqr: string;

  @ApiProperty()
  nic: string;

  @ApiProperty()
  dias_habiles: number;

  @ApiProperty()
  fecha_vencimiento: string;

  @ApiProperty()
  fecha_radicacion: string;

  @ApiProperty()
  resumen_caso: string;

  @ApiProperty()
  estado_agente: string;

  @ApiProperty()
  tabla: string;

  @ApiProperty()
  nombre_reclamante: string;

  @ApiProperty()
  direccion_fisica: string;

  @ApiProperty()
  correo: string;
}


@ApiSchema({ name: "ClientPqrInfoRequest" })
export class ClientPqrInfoRequestDto {
  @ApiProperty({ type: "number" })
  @IsNotEmpty()
  @IsInt()
  id: number;

  @ApiProperty({ type: "string"})
  @IsNotEmpty()
  @IsString()
  table: string;
}
