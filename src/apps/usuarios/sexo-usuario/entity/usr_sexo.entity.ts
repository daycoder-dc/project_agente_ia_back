import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "usr_sexo", schema: "mod_administracion" })
export class UsrSexoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", nullable: false })
  descripcion: string;

  @Column({ type: "bool", nullable: true, default: false })
  eliminado: boolean;

  @Column({ type: "timestamptz", nullable: true, default: () => "CURRENT_TIMESTAMP"})
  fecha_sistema: string;
}
