import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { UsrEstadosEntity } from "@app/usuarios/estados-usuario/entity/usr_estados.entity";
import type { UsrPersonasEntity } from "./usr_personas.entity";

@Entity({ schema: "hla_adm", name: "usr_usuarios" })
export class UsrUsuariosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  estado_id: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  username: string;

  @Column({ type: "text", nullable: false, select: false })
  password: string;

  @Column({ type: "bool", nullable: true, default: false })
  is_admin: boolean;

  @Column({ type: "varchar", nullable: true, length: 4 })
  codigo: string | null;

  @Column({ type: "bool", nullable: true, default: true })
  actualiza_password: boolean;

  @Column({ type: "varchar", nullable: true, default: "LOGIN" })
  contexto: string | null;

  @Column({ type: "int4", nullable: true, default: 0 })
  intentos_login: number;

  @Column({ type: "int4", nullable: true, default: 0 })
  intentos_recovery: number;

  @Column({ type: "timestamptz", nullable: true })
  fecha_bloqueo_recovery: string | null;

  @Column({ type: "timestamptz", nullable: true })
  fecha_bloqueo_login: string | null;

  @Column({ type: "bool", nullable: true, default: true })
  habilitado: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @OneToOne("UsrPersonasEntity", (persona:UsrPersonasEntity) => persona.usuario)
  persona: UsrPersonasEntity;

  @ManyToOne(() => UsrEstadosEntity)
  @JoinColumn({ name: "estado_id" })
  estado: UsrEstadosEntity;
}
