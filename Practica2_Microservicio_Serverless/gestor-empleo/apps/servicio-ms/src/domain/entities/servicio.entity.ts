import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'servicio' })
export class ServicioEntity {
  @PrimaryGeneratedColumn('uuid', { name: 'id_servicio' })
  id_servicio: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ name: 'cliente_id', type: 'uuid' })
  clienteId: string;

  @Column({ name: 'trabajador_id', type: 'uuid', nullable: true })
  trabajadorId: string | null;

  @Column({ name: 'estado_servicio', type: 'varchar', length: 50 })
  estadoServicio: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz', default: () => 'now()' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', default: () => 'now()' })
  updatedAt: Date;
}
