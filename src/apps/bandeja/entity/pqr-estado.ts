import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "hla_adm", name: "pqr_estado" })
export class PqrEstadoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  descripcion: string;

  @Column({ type: "varchar", nullable: true })
  color: string;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;
}
