export interface IChatPqrResponse {
  estado_id: number | null;
  lectura: string | null;
  clasificacion: string | null;
  decision: string | null;
  cliente: {
    nombre: string | null;
    correo: string | null;
    direccion: string | null;
    nic: string | null;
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
  checklist: {
    id: number;
    descripcion: string;
    marcado: boolean;
  } [];
}
