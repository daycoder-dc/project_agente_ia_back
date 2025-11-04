import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PqrCasoEntity } from "./pqr-caso";

@Entity({ schema: "hla_adm", name: "pqr_checklist"})
export class PqrChecklistEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  caso_id: number;

  @Column({ type: "varchar" })
  descripcion: string;

  @Column({ type: "bool", nullable: true, default: false })
  marcado: boolean;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @ManyToOne(() => PqrCasoEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "caso_id" })
  caso: PqrCasoEntity;
}
