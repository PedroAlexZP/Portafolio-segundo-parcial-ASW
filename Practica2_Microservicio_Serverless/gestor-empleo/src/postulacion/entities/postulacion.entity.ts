import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Vacante } from '../../vacante/entities/vacante.entity';
import { Contrato } from '../../contrato/entities/contrato.entity';

@Entity('postulacion')
export class Postulacion {
  @PrimaryGeneratedColumn('uuid', { name: 'id_postulacion' })
  id_postulacion: string;

  @Column({ type: 'varchar', length: 50 })
  estado_postulacion: string;

  @Column({ type: 'uuid' })
  vacante_id: string;

  @Column({ type: 'uuid' })
  usuario_id: string;

  @Column({ type: 'uuid', nullable: true })
  contratoIdContrato: string;

  @ManyToOne(() => Vacante, (vacante) => vacante.postulaciones)
  @JoinColumn({ name: 'vacante_id' })
  vacante: Vacante;

  @ManyToOne(() => Contrato, (contrato) => contrato.postulacion, {
    nullable: true,
  })
  @JoinColumn({ name: 'contratoIdContrato' })
  contrato: Contrato;
}
