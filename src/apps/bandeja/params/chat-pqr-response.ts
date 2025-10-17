export interface IChatPqrResponse {
  lectura: string;
  clasificacion: string;
  decision: string;
  cliente: {
    nombre: string;
    correo: string;
    direccion: string;
    nic: string;
  }
  pqr: {
    cargada: boolean;
    path: string;
    resaltar: string[];
  },
  historial: {
    id: number;
    estado_id: number;
    estado: string;
    marcado: boolean;
    fecha_marcado: string | null
  }[];
}
