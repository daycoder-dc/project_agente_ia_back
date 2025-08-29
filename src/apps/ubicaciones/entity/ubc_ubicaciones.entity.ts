import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { UbcTiposEntity } from "./ubc_tipos.entity";

@Entity({ schema: "mod_administracion", name: "ubc_ubicaciones" })
export class UbcUbicacionesEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  nombre: string;

  @Column({ type: "int4", nullable: false })
  tipo_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  fecha_sistema: string;

  @OneToOne(() => UbcTiposEntity)
  @JoinColumn({ name: 'tipo_id' })
  tipo: UbcTiposEntity;
}
