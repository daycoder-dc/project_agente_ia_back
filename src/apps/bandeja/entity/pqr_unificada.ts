import { Entity, PrimaryGeneratedColumn, Column, OneToOne, OneToMany } from 'typeorm';
import { PqrRegistrosResponseS3Entity } from './pqr_registros_response_s3';
import type { PqrRegistroOvS3Entity } from './pqr_registros_ov_s3';
import type { PqrCasoEntity } from './pqr-caso';

@Entity({ schema: 'data_general', name: 'pqr_unificada', synchronize: false })
export class PqrUnificadaEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  tabla_origen: string;

  @Column({ type: "int4", nullable: true })
  pasos: number | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  rad_open: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  rad_mercurio: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  asunto: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  tipo_pqr: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  nic: string | null;

  @Column({ type: 'int', nullable: true })
  dia_habiles: number | null;

  @Column({ type: 'date', nullable: true })
  fecha_vencimiento: string | null;

  @Column({ type: 'timestamp', nullable: true })
  fecha_radicacion: string | null;

  @Column({ type: 'text', nullable: true })
  observacion: string | null;

  @Column({ type: 'bool', default: false })
  verbales: boolean;

  @Column({ type: 'bool', default: false })
  oficina_virtual: boolean;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha_unificacion: string;

  @OneToOne("PqrCasoEntity", (rel: PqrCasoEntity) => rel.origen)
  caso: PqrCasoEntity | null;

  @OneToOne("PqrRegistroOvS3Entity", (rel: PqrRegistroOvS3Entity) => rel.origen)
  registros_ov: PqrRegistroOvS3Entity | null;

  @OneToMany("PqrRegistrosResponseS3Entity", (rel: PqrRegistrosResponseS3Entity) => rel.origen)
  registro_carta: PqrRegistrosResponseS3Entity[] | null;
}
