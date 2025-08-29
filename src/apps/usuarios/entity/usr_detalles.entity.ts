import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { UsrUsuariosEntity } from "./usr_usuarios.entity";

@Entity({ schema: "mod_administracion", name: "usr_detalles" })
export class UsrDetallesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  usuario_id: number;

  @Column({ type: "bool", nullable: true })
  acepta_terminos: boolean;

  @Column({ type: "timestamptz", nullable: true })
  fecha_verificacion: string;

  @Column({ type: "int4", nullable: true, default: 0 })
  intentos_fallidos: number;

  @Column({ type: "timestamptz", nullable: true })
  fecha_bloqueo: string;

  @Column({ type: "timestamptz", nullable: true })
  fecha_sesion: string;

  @Column({ type: "inet", nullable: true })
  ip_sesion: string;

  @Column({ type: "bool", nullable: true, default: false })
  es_admin: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  es_system: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  tiene_dfa: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "int4", nullable: true })
  editado_por: number;

  @Column({ type: "timestamptz", nullable: true })
  fecha_editado: string;

  @Column({ type: "int4", nullable: true })
  creado_por: number;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @OneToOne(() => UsrUsuariosEntity)
  @JoinColumn({ name: "usuario_id" })
  usuario: UsrUsuariosEntity;
}
