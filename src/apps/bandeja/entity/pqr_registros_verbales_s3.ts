import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "data_general", name: "registros_verbales_s3", synchronize: false })
export class PqrRegistrosVerbalesS3 {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "bool", default: true })
  procesado: boolean;

  @Column({ type: "bool", default: false })
  sincronizado_bd: boolean;

  @Column({ type: "bool", default: false })
  requiere_resubida: boolean;

  @Column({ type: "jsonb", nullable: true })
  metadatos: string;

  @Column({ type: "text", nullable: true })
  observaciones: string;

  @Column({ type: "int4", nullable: true, default: 1 })
  intentos_carga: number;

  @Column({ type: "text", nullable: true })
  ultimo_error: string;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_carga: string;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_archivo: string;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_creacion: string;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_actualizacion: string;

  @Column({ type: "varchar", nullable: true })
  nombre_archivo: string;

  @Column({ type: "int4", default: 0 })
  tamano_archivo: number;

  @Column({ type: "varchar", nullable: true })
  tipo_archivo: string;

  @Column({ type: "varchar", nullable: true })
  hash_archivo: string;

  @Column({ type: "varchar", nullable: true })
  clave_s3: string;

  @Column({ type: "varchar", nullable: true })
  empresa: string;

  @Column({ type: "varchar", nullable: true })
  tipo_contenido: string;

  @Column({ type: "varchar", default: "subido" })
  estado_carga: string;

  @Column({ type: "varchar", default: "user" })
  origen_carga: string;

  @Column({ type: "varchar", nullable: true })
  numero_reclamo_sgc: string;
}
