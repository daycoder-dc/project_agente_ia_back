import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MenTiposEntity } from "@app/modulos/menus/tipos-menus/entity/men_tipos.entity";
import { ModModulosEntity } from "@app/modulos/entity/mod_modulos.entity";

@Entity({ schema: "mod_administracion", name: "men_menus" })
export class MenMenusEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  nombre: string;

  @Column({ type: "int4", nullable: false })
  modulo_id: number;

  @Column({ type: "text", nullable: true })
  ruta: string;

  @Column({ type: "text", nullable: true })
  icono: string;

  @Column({ type: "int4", nullable: false })
  orden: number;

  @Column({ type: "int4", nullable: false })
  tipo_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => ModModulosEntity)
  @JoinColumn({ name: "modulo_id"})
  modulo: ModModulosEntity;

  @ManyToOne(() => MenTiposEntity)
  @JoinColumn({ name: "tipo_id" })
  tipo: MenTiposEntity;
}
