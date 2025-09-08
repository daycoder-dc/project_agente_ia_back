import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MenMenusEntity } from "@app/menus/entity/men_menus.entity";

@Entity({ name: "men_relaciones", schema: "mod_administracion", })
export class MenRelacionesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  padre_menu_id: number;

  @Column({ type: "int4", nullable: false })
  hijo_menu_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => MenMenusEntity)
  @JoinColumn({ name: "padre_menu_id" })
  menu_padre: MenMenusEntity;

  @ManyToOne(() => MenMenusEntity)
  @JoinColumn({ name: "hijo_menu_id" })
  menu_hijo: MenMenusEntity;
}
