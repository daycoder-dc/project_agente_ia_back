import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PqrCasoEntity } from "./pqr-caso";

@Entity({ schema: "hla_adm", name: "pqr_historial" })
export class PqrHistorialEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  caso_id: number;

  @Column({ type: "varchar" })
  estado: string;

  @Column({ type: "bool", default: false })
  marcado: boolean;

  @Column({ type: "bool", default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true })
  fecha_marcado: string;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => PqrCasoEntity)
  @JoinColumn({ name: "caso_id" })
  caso: PqrCasoEntity;
}
