import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PqrEstadoEntity } from "./pqr-estado";
import { PqrCasoEntity } from "./pqr-caso";

@Entity({ schema: "hla_adm", name: "pqr_historial" })
export class PqrHistorialEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4" })
  caso_id: number;

  @Column({ type: "int4" })
  estado_id: number;

  @Column({ type: "bool", default: false })
  marcado: boolean;

  @Column({ type: "bool", default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true })
  fecha_marcado: string;

  @Column({ type: "timestamptz", default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => PqrCasoEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "caso_id" })
  caso: PqrCasoEntity;

  @ManyToOne(() => PqrEstadoEntity)
  @JoinColumn({ name: "estado_id" })
  estado: PqrEstadoEntity;
}
