import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { UsrEstadosEntity } from "./usr_estados.entity";

@Entity({ schema: "mod_administracion", name: "usr_usuarios" })
export class UsrUsuariosEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false, unique: true })
  correo: string;

  @Column({ type: "text", nullable: false, select: false })
  password: string;

  @Column({ type: "int4", nullable: false })
  estado_id: number;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP" })
  fecha_sistema: string;

  @OneToOne(() => UsrEstadosEntity)
  @JoinColumn({ name: "estado_id" })
  estado: UsrEstadosEntity;
}
