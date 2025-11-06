import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PqrCasoEntity } from "./pqr-caso";

@Entity({ schema: "hla_adm", name: "pqr_chat" })
export class PqrChatEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  caso_id: number;

  @Column({ type: "varchar" })
  rol: string; // user | model

  @Column({ type: "varchar" })
  nombre: string;

  @Column({ type: "text", nullable: true })
  text: string | null;

  @Column({ type: "text", nullable: true })
  archivo_nombre: string | null;

  @Column({ type: "text", nullable: true })
  archivo_url: string | null;

  @Column({ type: "varchar", nullable: true })
  archivo_type: string | null;

  @Column({ type: "boolean", default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz" })
  fecha: string;

  @ManyToOne(() => PqrCasoEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "caso_id" })
  caso: PqrCasoEntity;
}
