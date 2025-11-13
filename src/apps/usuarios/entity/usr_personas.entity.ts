import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { PryProyectosEntity } from "@app/proyectos/entity/pry_proyectos.entity";
import { UsrSexoEntity } from "../sexo-usuario/entity/usr_sexo.entity";
import type { RpRolesEntity } from "@app/roles/entity/rp_roles.entity";
import { UsrUsuariosEntity } from "./usr_usuarios.entity";

@Entity({ schema: "hla_adm", name: "usr_personas" })
export class UsrPersonasEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  usuario_id: number;

  @Column({ type: "varchar", nullable: false })
  nombres: string;

  @Column({ type: "varchar", nullable: false })
  apellidos: string;

  @Column({ type: "varchar", nullable: false })
  identificacion: string;

  @Column({ type: "varchar", nullable: false })
  correo: string;

  @Column({ type: "int4", nullable: true })
  rol_id: number;

  @Column({ type: "int4", nullable: true })
  proyecto_id: number;

  @Column({ type: "varchar", nullable: true })
  area_id: string | null;

  @Column({ type: "int4", nullable: true })
  sexo_id: number;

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

  @OneToOne(() => UsrUsuariosEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "usuario_id" })
  usuario: UsrUsuariosEntity;

  @ManyToOne("RpRolesEntity", (rol: RpRolesEntity) => rol.id, { onDelete: "NO ACTION" })
  @JoinColumn({ name: "rol_id" })
  rol: RpRolesEntity;

  @ManyToOne("PryProyectosEntity", (pry:PryProyectosEntity) => pry.id, { onDelete: "NO ACTION" })
  @JoinColumn({ name: "proyecto_id" })
  proyecto: PryProyectosEntity;

  @ManyToOne(() => UsrSexoEntity, { onDelete: "NO ACTION" })
  @JoinColumn({ name: "sexo_id" })
  sexo: UsrSexoEntity;
}
