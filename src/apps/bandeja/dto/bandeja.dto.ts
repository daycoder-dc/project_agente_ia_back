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

@ApiSchema({ name: "BandejaPqrInfoResponse" })
export class BandejaPqrInfoDto {
  @ApiProperty({ type: "number" })
  id: number;

  @ApiProperty({ type: "string", nullable: true })
  agente_lectura: string | null;

  @ApiProperty({
    type: "array",
    items: { type: "string", nullable: true }
  })
  agente_pclaves: string[] | null;

  @ApiProperty({ type: "string", nullable: true })
  agente_clasificacion: string | null;

  @ApiProperty({ type: "string", nullable: true })
  agente_decision: string | null;

  @ApiProperty({ type: "string", nullable: true })
  cliente_nombre: string | null;

  @ApiProperty({ type: "string", nullable: true })
  cliente_nic: string | null;

  @ApiProperty({ type: "string", nullable: true })
  cliente_direccion: string | null;

  @ApiProperty({ type: "string", nullable: true })
  cliente_correo: string | null;

  @ApiProperty({ type: "boolean", nullable: true })
  pqr_cargada: boolean;

  @ApiProperty({ type: "string", nullable: true })
  carta_url: string | null;

  @ApiProperty({ type: "string", nullable: true })
  pqr_url: string | null;

  @ApiProperty({
    type: "object",
    properties: {
      id: { type: "number" },
      descripcion:  { type: "string" }
    }
  })
  estado: {
    id: number;
    descripcion: string;
  };

  @ApiProperty({
    type: "array",
    items: {
      type: "object",
      properties: {
        id: { type: "number" },
        estado: { type: "string" },
        marcado: { type: "boolean" },
        fecha_marcado: { type: "string", nullable: true }
      }
    }
  })
  historial: {
    id: number;
    estado: string;
    marcado: boolean;
    fecha_marcado: string | null
  }[];

  @ApiProperty({
    type: "array",
    items: {
      type: "object",
      properties: {
        id: { type: "number" },
        rol: { type: "string" },
        nombre: { type: "string" },
        text: { type: "string" },
        archivo_nombre: { type: "string", nullable: true },
        archivo_url: { type: "string", nullable: true },
        archivo_type: { type: "string", nullable: true },
        fecha: { type: "string" }
      }
    }
  })
  chat: {
    id: number;
    rol: string;
    nombre: string;
    text: string | null;
    archivo_nombre: string | null;
    archivo_url: string | null;
    archivo_type: string | null;
    fecha: string;
  } []
}
