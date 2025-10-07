import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity({ schema: "hla_adm", name: "pqr_caso" })
export class PqrCasoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  id_origen: number;

  @Column({ type: "varchar", length: 100 })
  tabla: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  lectura: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  clasificacion: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  desicion: string;

  @Column({ type: "boolean", default: false })
  pqr_cargada: boolean;

  @Column({ type: "varchar", length: 500, nullable: true })
  pqr_url: string;

  @Column({ type: "text", nullable: true })
  pqr_palabras: string;

  @Column({ type: "boolean", default: false })
  carta_proyectada: boolean;

  @Column({ type: "varchar", length: 500, nullable: true })
  cartar_url: string;

  @Column({ type: "int" })
  estado_id: number;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  fecha_systema: string;
}

// ------------------------------------------------------------

@Entity({ schema: "hla_adm", name: "pqr_estado" })
export class PqrEstadoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  descripcion: string;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}

// ------------------------------------------------------------

@Entity({ schema: "hla_adm", name: "pqr_historial" })
export class PqrHistorialEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  caso_id: number;

  @Column({ type: "int" })
  estado_id: number;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}

// ------------------------------------------------------------

@Entity({ schema: "adm_system", name: "pqr_chat" })
export class PqrChatEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  caso_id: number;

  @Column({ type: "varchar", length: 20 })
  rol: string; // user | model

  @Column({ type: "text", nullable: true })
  text: string | null;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}

// ------------------------------------------------------------

@Entity({ schema: "adm_system", name: "pqr_chat_anexo" })
export class PqrChatAnexoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  chat_id: number;

  @Column({ type: "varchar", length: 200 })
  nombre: string;

  @Column({ type: "varchar", length: 500 })
  url: string;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}
