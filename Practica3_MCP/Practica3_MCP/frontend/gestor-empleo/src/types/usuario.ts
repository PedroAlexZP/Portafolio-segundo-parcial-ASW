// Replicación de la entidad Usuario del backend sin decoradores TypeORM
export interface Usuario {
  id_usuario: string;
  nombre: string;
  edad: number | null;
  correo: string;
  password: string;
  rol: boolean;
  trabajador?: boolean;
}
