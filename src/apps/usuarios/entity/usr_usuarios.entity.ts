import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { UsrEstadosEntity } from "@app/usuarios/estados-usuario/entity/usr_estados.entity";
import type { UsrPersonasEntity } from "./usr_personas.entity";

@Entity({ schema: "mod_administracion", name: "usr_usuarios" })
export class UsrUsuariosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  estado_id: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  username: string;

  @Column({ type: "text", nullable: false, select: false })
  password: string;

  @Column({ type: "varchar", nullable: true, length: 4 })
  codigo_verif: string;

  @Column({ type: "bool", nullable: true, default: false })
  actualiza_password: boolean;

  @Column({ type: "bool", nullable: true, default: true })
  actualiza_usuario: boolean;

  @Column({ type: "int4", nullable: true, default: 0 })
  intentos_fallidos: number;

  @Column({ type: "timestamptz", nullable: true })
  fecha_bloqueo: string;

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
