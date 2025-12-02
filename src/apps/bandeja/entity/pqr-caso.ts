import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import type { PqrChecklistEntity } from "./pqr-checklist";
import type { PqrHistorialEntity } from "./pqr-historial";
import { PqrUnificadaEntity } from "./pqr_unificada";
import type { PqrChatEntity } from "./pqr-chat";
import { PqrEstadoEntity } from "./pqr-estado";

@Entity({ schema: "hla_adm", name: "pqr_caso" })
export class PqrCasoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  origen_id: number;

  @Column({ type: "text", nullable: true })
  agente_lectura: string | null;

  @Column({ type: "text", nullable: true })
  agente_pclaves: string | null;

  @Column({ type: "text", nullable: true })
  agente_clasificacion: string | null;

  @Column({ type: "text", nullable: true })
  agente_decision: string | null;

  @Column({ type: "text", nullable: true })
  agente_session_id: string | null;

  @Column({ type: "varchar", length: 250, nullable: true })
  cliente_nombre: string | null;

  @Column({ type: "varchar", length: 60, nullable: true })
  cliente_nic: string | null;

  @Column({ type: "text", nullable: true })
  cliente_direccion: string | null;

  @Column({ type: "varchar", length: 250, nullable: true })
  cliente_correo: string | null;

  @Column({ type: "boolean", default: false })
  pqr_cargada: boolean;

  @Column({ type: "varchar", nullable: true })
  pqr_archivo_nombre: string | null;

  @Column({ type: "text", nullable: true })
  pqr_archivo_ruta: string | null;

  @Column({ type: "varchar", nullable: true })
  pqr_archivo_tipo: string | null;

  @Column({ type: "text", nullable: true })
  carta_url: string | null;

  @Column({ type: "int4", nullable: false, default: 0 })
  carta_version: number;

  @Column({ type: "int" })
  estado_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  procesado: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  procesando: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  procesado_error: boolean;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  fecha_systema: string;

  @ManyToOne(() => PqrEstadoEntity)
  @JoinColumn({ name: "estado_id" })
  estado: PqrEstadoEntity;

  @OneToMany("PqrHistorialEntity", (rel:PqrHistorialEntity) => rel.caso)
  historial: PqrHistorialEntity[];

  @OneToMany("PqrChatEntity", (rel: PqrChatEntity) => rel.caso)
  chat: PqrChatEntity[];

  @OneToMany("PqrChecklistEntity", (rel: PqrChecklistEntity) => rel.caso)
  checklist: PqrChecklistEntity[];

  @OneToOne(() => PqrUnificadaEntity, { createForeignKeyConstraints: false })
  @JoinColumn({ name: "origen_id" })
  origen: PqrUnificadaEntity;
}
