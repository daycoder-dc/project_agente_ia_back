import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "mod_administracion", name: "mod_modulos" })
export class ModModulosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  nombre: string;

  @Column({ type: "varchar", nullable: false })
  schema: string;

  @Column({ type: "bool", nullable: true, default: false })
  es_base: boolean;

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
}
