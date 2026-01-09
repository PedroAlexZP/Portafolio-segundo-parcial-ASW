import { Column, Entity, PrimaryGeneratedColumn, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { CategoriaTrabajo } from '../../categoria_trabajo/entities/categoria_trabajo.entity';
import { Vacante } from '../../vacante/entities/vacante.entity';

@Entity('hoja_vida')
export class HojaVida {
  @PrimaryGeneratedColumn('uuid')
  id_hojaVida: string;

  @Column()
  usuario_id: string;

  @Column()
  experiencia: string;

  @Column()
  descripcion: string;

  @Column()
  habilidades: string;

  @Column()
  categoria_trabajo_id: string;

  @OneToMany(() => Vacante, (vacante) => vacante.hojaVida)
  vacantes?: Vacante[];

  @ManyToOne(() => CategoriaTrabajo, (categoria) => categoria.hojasVida, {
    nullable: true,
  })
  @JoinColumn({ name: 'categoria_trabajo_id' })
  categoriaTrabajo?: CategoriaTrabajo;

}
