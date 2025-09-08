import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { MenTiposEntity } from "@app/menus/tipos-menus/entity/men_tipos.entity";
import { MenRelacionesEntity } from "./men_relaciones.entity";
@Entity({ schema: "mod_administracion", name: "men_menus" })
export class MenMenusEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  nombre: string;

  @Column({ type: "text", nullable: true })
  ruta: string;

  @Column({ type: "text", nullable: true })
  icono: string;

  @Column({ type: "int4", nullable: false })
  orden: number;

  @Column({ type: "int4", nullable: false })
  tipo_id: number;

  @Column({ type: "bool", nullable: true, default: true })
  visible: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  base: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => MenTiposEntity)
  @JoinColumn({ name: "tipo_id" })
  tipo: MenTiposEntity;
}
