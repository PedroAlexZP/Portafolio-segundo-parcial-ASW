import axios, { AxiosInstance } from 'axios';

export interface ServicioRecord {
  id_servicio: string;
  nombre: string;
  cliente_id: string;
  trabajador_id?: string | null;
  estadoServicio: string;
}

export interface VacanteRecord {
  id_vacante: string;
  usuario_id: string;
  descripcion: string;
  profesional: boolean;
  postulaciones?: Array<{ id_postulacion: string; estado_postulacion: string }>;
}

export interface PostulacionPayload {
  vacante_id: string;
  usuario_id: string;
  estado_postulacion: string;
}

export interface PostulacionRecord extends PostulacionPayload {
  id_postulacion: string;
}

export class BackendClient {
  private readonly http: AxiosInstance;

  constructor(baseURL: string) {
    this.http = axios.create({
      baseURL,
      timeout: 20000,
    });
  }

  async listServicios(): Promise<ServicioRecord[]> {
    const { data } = await this.http.get<ServicioRecord[]>('/api/servicios');
    return data;
  }

  async getServicioById(id: string): Promise<ServicioRecord> {
    const { data } = await this.http.get<ServicioRecord>(`/api/servicios/${id}`);
    return data;
  }

  async getVacanteById(id: string): Promise<VacanteRecord> {
    const { data } = await this.http.get<VacanteRecord>(`/api/vacante/${id}`);
    return data;
  }

  async createPostulacion(payload: PostulacionPayload): Promise<PostulacionRecord> {
    const { data } = await this.http.post<PostulacionRecord>(
      '/api/postulaciones',
      payload,
    );
    return data;
  }
}
