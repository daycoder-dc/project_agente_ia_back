import { UsrPersonasEntity } from "@app/usuarios/entity/usr_personas.entity";
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { RpPermisosEntity } from "./rp_permisos.entity";

@Entity({ name: "rp_roles", schema: "hla_adm" })
export class RpRolesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  nombre: string;

  @Column({ type: "varchar", nullable: true })
  descripcion: string;

  @Column({ type: "bool", nullable: true, default: false })
  es_admin: boolean;

  @Column({ type: "bool", nullable: true, default: true })
  habilitado: boolean;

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

  @OneToMany(() => RpPermisosEntity, (permiso) => permiso.rol)
  permisos: RpPermisosEntity[];

  @OneToMany(() => UsrPersonasEntity, (persona) => persona.rol)
  persona: UsrPersonasEntity;
}
