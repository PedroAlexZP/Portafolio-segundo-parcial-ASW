import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'postulacion' })
export class PostulacionEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id_postulacion' })
  id_postulacion: string;

  @Column({ name: 'estado_postulacion', type: 'varchar', length: 50 })
  estado_postulacion: string;

  @Column({ name: 'vacante_id', type: 'uuid' })
  vacante_id: string;

  @Column({ name: 'usuario_id', type: 'uuid' })
  usuario_id: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', default: () => 'now()' })
  updatedAt: Date;
}
