import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Negociacion } from '../..//negociacion/entities/negociacion.entity';

@Entity('servicio')
export class Servicio {
  @PrimaryGeneratedColumn('uuid', { name: 'id_servicio' })
  id_servicio: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'uuid', name: 'cliente_id' })
  cliente_id: string;

  @Column({ type: 'uuid', name: 'trabajador_id', nullable: true })
  trabajador_id?: string;

  @Column({ type: 'varchar', length: 50 })
  estadoServicio: string;

  @OneToMany(() => Negociacion, (negociacion) => negociacion.servicio)
  negociaciones: Negociacion[];
}
