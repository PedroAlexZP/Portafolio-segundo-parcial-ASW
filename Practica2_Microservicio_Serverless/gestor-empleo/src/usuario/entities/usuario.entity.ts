import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
@Entity('usuario')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id_usuario: string;

  @Column()
  nombre: string;

  @Column({ nullable: true, default: null })
  edad: number;

  @Column()
  correo: string;

  @Column()
  password: string;

  @Column({ default: false })
  rol: boolean;

  @Column({ type: 'boolean', default: false })
  trabajador: boolean;

}
