import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "mod_administracion", name: "emp_empresas" })
export class EmpEmpresasEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  razon_social: string;

  @Column({ type: "varchar", nullable: false, unique: true })
  nit: string;

  @Column({ type: "varchar", nullable: true })
  alias: string;

  @Column({ type: "varchar", nullable: true })
  correo: string;

  @Column({ type: "varchar", nullable: true })
  sitio_web: string;

  @Column({ type: "int4", nullable: true })
  pais_ubicacion_id: number;

  @Column({ type: "int4", nullable: true })
  ciudad_ubicacion_id: number;

  @Column({ type: "bool", nullable: true, default: true })
  habilitado: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "int4", nullable: true })
  editado_por: number;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_editado: string;

  @Column({ type: "int4", nullable: true })
  creado_por: number;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}
