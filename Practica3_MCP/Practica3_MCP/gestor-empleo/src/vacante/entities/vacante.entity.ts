import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { Postulacion } from '../../postulacion/entities/postulacion.entity';
import { HojaVida } from '../../hoja-vida/entities/hoja-vida.entity';
import { CategoriaTrabajo } from '../../categoria_trabajo/entities/categoria_trabajo.entity';

@Entity('vacante')
export class Vacante {
  @PrimaryGeneratedColumn('uuid', { name: 'id_vacante' })
  id_vacante: string;

  @Column({ type: 'uuid', name: 'usuario_id' })
  usuario_id: string;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({ default: false })
  profesional: boolean;

  @OneToMany(() => Postulacion, (postulacion) => postulacion.vacante)
  postulaciones: Postulacion[];

  @ManyToOne(() => HojaVida, (hoja) => hoja.vacantes, { nullable: true })
  @JoinColumn({ name: 'hoja_vida_id' })
  hojaVida?: HojaVida;

  @ManyToOne(() => CategoriaTrabajo, (categoria) => categoria.vacantes, {
    eager: true,
  })
  categoria: CategoriaTrabajo;
}
