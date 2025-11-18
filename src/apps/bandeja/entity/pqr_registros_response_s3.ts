import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from "typeorm";
import { PqrUnificadaEntity } from "./pqr_unificada";

@Entity({ schema: "data_general", name: "registros_response_s3", synchronize: false })
export class PqrRegistrosResponseS3Entity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "bool", default: true })
  procesado: boolean;

  @Column({ type: "bool", default: false })
  sincronizado_bd: boolean;

  @Column({ type: "bool", default: false })
  requiere_resubida: boolean;

  @Column({ type: "jsonb", nullable: true })
  metadatos: Record<string, any> | null;

  @Column({ type: "text", nullable: true })
  observaciones: string | null;

  @Column({ type: "int", default: 1 })
  intentos_carga: number;

  @Column({ type: "text", nullable: true })
  ultimo_error: string | null;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_carga: string | null;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_archivo: string | null;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_creacion: string | null;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_actualizacion: string | null;

  @Column({ type: "varchar", nullable: true })
  nombre_archivo: string | null;

  @Column({ type: "int", default: 0 })
  tamano_archivo: number;

  @Column({ type: "varchar", nullable: true })
  tipo_archivo: string | null;

  @Column({ type: "varchar", nullable: true })
  hash_archivo: string | null;

  @Column({ type: "varchar", nullable: true })
  clave_s3: string | null;

  @Column({ type: "varchar", nullable: true })
  empresa: string | null;

  @Column({ type: "varchar", nullable: true })
  tipo_contenido: string | null;

  @Column({ type: "varchar", default: "subido" })
  estado_carga: string;

  @Column({ type: "varchar", default: "bot" })
  origen_carga: string;

  @Column({ type: "varchar", nullable: true })
  numero_reclamo_sgc: string | null;

  @Column({ type: "int4", nullable: true, default: 1 })
  version_archivo: number;

  @OneToOne(() => PqrUnificadaEntity, { createForeignKeyConstraints: false })
  @JoinColumn({ name: "numero_reclamo_sgc", referencedColumnName: "rad_open" })
  origen: PqrUnificadaEntity | null;
}
