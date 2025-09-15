import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "pry_proyectos", schema: "mod_administracion" })
export class PryProyectosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  nombre: string;

  @Column({ type: "bool", nullable: true, default: true })
  habilitado: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}
