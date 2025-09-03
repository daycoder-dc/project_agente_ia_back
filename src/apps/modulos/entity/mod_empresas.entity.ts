import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { EmpEmpresasEntity } from "@app/empresas/entity/emp_empresas.entity";
import { ModModulosEntity } from "./mod_modulos.entity";

@Entity({ schema: "mod_administracion", name: "mod_empresas" })
export class ModEmpresasEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  empresa_id: number;

  @Column({ type: "int4", nullable: false })
  modulo_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP"})
  fecha_sistema: string;

  @ManyToOne(() => EmpEmpresasEntity)
  @JoinColumn({ name: "empresa_id" })
  empresa: EmpEmpresasEntity;

  @ManyToOne(() => ModModulosEntity)
  @JoinColumn({ name: "modulo_id" })
  modulo: ModModulosEntity;
}
