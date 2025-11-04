import { ApiProperty, ApiSchema } from "@nestjs/swagger";
import { IsInt } from "class-validator";

@ApiSchema({ name: "BandejaResponse" })
export class BandejaDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  tabla_origen: string;

  @ApiProperty()
  rad_open: string | null;

  @ApiProperty()
  rad_mercurio: string | null;

  @ApiProperty()
  asunto: string | null;

  @ApiProperty()
  tipo_pqr: string | null;

  @ApiProperty()
  nic: string | null;

  @ApiProperty()
  dias_habiles: number | null;

  @ApiProperty()
  fecha_vencimiento: string | null;

  @ApiProperty()
  fecha_radicacion: string | null;

  @ApiProperty()
  resumen_caso: string | null;

  @ApiProperty()
  verbales: boolean;

  @ApiProperty()
  oficina_virtual: boolean;

  @ApiProperty()
  desicion: string | null;

  @ApiProperty()
  estado_agente: string;

  @ApiProperty()
  estado_agente_color: string;

  @ApiProperty()
  carta_url: string | null;
}

@ApiSchema({ name: "BandejaPqrInfoResponse" })
export class BandejaPqrInfoDto {
  @ApiProperty({ type: "number" })
  id: number | null;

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

  @ApiProperty({ type: "boolean"})
  is_verbales: boolean;

  @ApiProperty({ type: "boolean" })
  is_oficina_virtual: boolean;

  @ApiProperty({
    type: "object",
    properties: {
      id: { type: "number" },
      descripcion:  { type: "string" }
    }
  })
  estado: {
    id: number | null;
    descripcion: string | null;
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
    estado_id: number;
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
  } [];

  @ApiProperty({
    type: "array",
    items: {
      type: "object",
      properties: {
        id: { type: "number" },
        descripcion: { type: "string" },
        marcado: { type: "boolean" }
      }
    }
  })
  checklist: {
    id: number;
    descripcion: string;
    marcado: boolean;
  } []
}

@ApiSchema({ name: "BandejaCasoIds" })
export class BandejaCasoIds {
  @ApiProperty({ type: "array", items: { type: "number" }})
  @IsInt({ each: true })
  caso_ids: number[];
}
