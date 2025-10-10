import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ schema: "data_general", name: "archivos_adjuntos" })
export class ArchivosAdjuntosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, nullable: false })
  tabla_origen: string;

  @Column({ type: "int8", nullable: false })
  registro_id: number;

  @Column({ type: "varchar", nullable: false })
  nombre_archivo: string;

  @Column({ type: "varchar", length: 500, nullable: false })
  ruta_archivo: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  tipo_archivo: string;

  @Column({ type: "int8", nullable: true })
  tamano_archivo: number;

  @Column({ type: "timestamp", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_adjunto: string;
}
