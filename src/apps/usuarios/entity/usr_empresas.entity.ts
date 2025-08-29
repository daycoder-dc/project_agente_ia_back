import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { EmpEmpresasEntity } from "@app/empresas/entity/emp_empresas.entity";
import { UsrUsuariosEntity } from "./usr_usuarios.entity";

@Entity({ schema: "mod_administracion", name: "usr_empresas" })
export class UsrEmpresasEntity {
  @PrimaryColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  usuario_id: number;

  @Column({ type: "int4", nullable: false })
  empresa_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => UsrUsuariosEntity)
  @JoinColumn({ name: "usuario_id" })
  usuario: UsrUsuariosEntity;

  @ManyToOne(() => EmpEmpresasEntity)
  @JoinColumn({ name: "empresa_id" })
  empresa: EmpEmpresasEntity;
}
