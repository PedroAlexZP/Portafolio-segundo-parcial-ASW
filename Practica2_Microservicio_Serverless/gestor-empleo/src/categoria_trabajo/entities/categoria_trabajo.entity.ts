import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { HojaVida } from '../../hoja-vida/entities/hoja-vida.entity';
import { Vacante } from '../../vacante/entities/vacante.entity';

@Entity('categoria_trabajo')
export class CategoriaTrabajo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  nombre: string;

  @Column()
  descripcion: string;

  @OneToMany(() => HojaVida, (hoja) => hoja.categoriaTrabajo)
  hojasVida?: HojaVida[];

  @OneToMany(() => Vacante, (vacante) => vacante.categoria)
  vacantes: Vacante[];
}
