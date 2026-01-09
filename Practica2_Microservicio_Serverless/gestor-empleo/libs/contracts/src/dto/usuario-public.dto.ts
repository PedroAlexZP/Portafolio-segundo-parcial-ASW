export interface UsuarioPublicDto {
  id_usuario: string;
  correo: string;
  nombre: string;
  edad: number | null;
  rol: boolean;
  trabajador: boolean;
  createdAt: Date;
  updatedAt: Date;
}
