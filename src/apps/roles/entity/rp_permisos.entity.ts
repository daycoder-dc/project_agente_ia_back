import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MenMenusEntity } from "@app/menus/entity/men_menus.entity";
import { RpRolesEntity } from "@app/roles/entity/rp_roles.entity";

@Entity({ name: "rp_permisos", schema: "hla_adm" })
export class RpPermisosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  rol_id: number;

  @Column({ type: "int4", nullable: false })
  menu_id: number;

  @Column({ type: "bool", nullable: true })
  visible: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  p_ver: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  p_crear: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  p_editar: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  p_eliminar: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => RpRolesEntity, { onDelete: "CASCADE", onUpdate: "CASCADE" })
  @JoinColumn({ name: "rol_id" })
  rol: RpRolesEntity;

  @ManyToOne(() => MenMenusEntity)
  @JoinColumn({ name: "menu_id"})
  menu: MenMenusEntity;
}
