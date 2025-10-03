import { Entity } from "typeorm";

@Entity({ schema: "adm_system", name: "pqr_caso" })
export class PqrCasoEntity {
  id: number;
  id_origen: number;
  tabla: string;
  lectura: string;
  clasificacion: string;
  desicion: string;
  pqr_cargada: boolean;
  url_archivo: string;
  estado_id: number;
  eliminado: boolean;
  fecha_systema: string;
}

/**
 * ## ESTADOS
 * - Pendiente pdf.PQR
 * - Procesado
 * - Clasificado
 * - Pendiente Pruebas
 * - Escalado
 * - Pendiente Información
 * - Carta Proyectada
 * - Proyectado
 */
export class PqrEstadoEntity {
  id: number;
  descripcion: string;
  eliminado: boolean;
  fecha_sistema: string;
}

export class PqrHistorialEntity {
  id: number;
  caso_id: number;
  estado_id: number;
  eliminado: boolean;
  fecha_sistema: string;
}
