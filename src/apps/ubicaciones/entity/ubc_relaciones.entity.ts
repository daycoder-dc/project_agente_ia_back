import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { UbcUbicacionesEntity } from "./ubc_ubicaciones.entity";

@Entity({ schema: "mod_administracion", name: "ubc_relaciones" })
export class UbcRelacionesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int4", nullable: false })
  padre_ubicacion_id: number;

  @Column({ type: "int4", nullable: false })
  hijo_ubicacion_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP"})
  fecha_sistema: string;

  @ManyToOne(() => UbcUbicacionesEntity)
  @JoinColumn({ name: "padre_ubicacion_id" })
  ubicacion_padre: UbcUbicacionesEntity;

  @ManyToOne(() => UbcUbicacionesEntity)
  @JoinColumn({ name: "hijo_ubicacion_id"})
  buicacion_hijo: UbcUbicacionesEntity;
}
