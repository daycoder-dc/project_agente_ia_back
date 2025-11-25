import { Injectable, Logger } from '@nestjs/common';

// Definición de la estructura de métricas para el último caso
export type CasoMetric = {
  rad_open: string, 
  last_run: Date | null,
  duration_ms: number,
  status: 'SUCCESS' | 'FAILURE' | null,
}

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);
  
  // --- MÉTRICAS: CASOS ESCRITOS ---
  private _casos_escritos = 0;
  private _casos_escritos_procesados = 0;
  private _casos_escritos_error = 0;
  private _casos_escritos_logs: string[] = [];

  private readonly _ultimo_caso_escrito: CasoMetric = {
    rad_open: "",
    last_run: null,
    duration_ms: 0,
    status: null
  };

  // --- MÉTRICAS: CASOS VERBALES (Replicado) ---
  private _casos_verbales = 0;
  private _casos_verbales_procesados = 0;
  private _casos_verbales_error = 0;
  private _casos_verbales_logs: string[] = [];

  private readonly _ultimo_caso_verbal: CasoMetric = {
    rad_open: "",
    last_run: null,
    duration_ms: 0,
    status: null
  };

  // --- MÉTRICAS: CASOS OV (Replicado) ---
  private _casos_ov = 0;
  private _casos_ov_procesados = 0;
  private _casos_ov_error = 0;
  private _casos_ov_logs: string[] = [];

  private readonly _ultimo_caso_ov: CasoMetric = {
    rad_open: "",
    last_run: null,
    duration_ms: 0,
    status: null
  };
  
  // --- FUNCIÓN UTILITARIA (Manejo de Logs) ---
  private _pushLog(logsArray: string[], msg: string): void {
    const timestampedMsg = `[${new Date().toISOString()}] ${msg}`;
    if (logsArray.length >= 100) {
      logsArray.shift(); // Elimina el log más antiguo
    }
    logsArray.push(timestampedMsg);
    this.logger.log(msg);
  }


  // ====================================================================
  // 1. LÓGICA DE CASOS ESCRITOS (Basado en tu código original)
  // ====================================================================

  async casos_escritos() {
    return {
      total_casos: this._casos_escritos,
      total_procesados: this._casos_escritos_procesados,
      total_error: this._casos_escritos_error,
      ultimo_caso: this._ultimo_caso_escrito,
      logs: this._casos_escritos_logs
    };
  }

  async count_casos_escritos() {
    this._casos_escritos++;
  }

  async count_casos_escritos_procesados() {
    this._casos_escritos_procesados++;
  }

  async count_casos_escritos_error() {
    this._casos_escritos_error++;
  }

  async set_caso_escrito(item: Partial<CasoMetric>) {
    this._ultimo_caso_escrito.rad_open = item.rad_open ?? "";
    this._ultimo_caso_escrito.last_run = item.last_run ?? null;
    this._ultimo_caso_escrito.duration_ms = 0;
    this._ultimo_caso_escrito.status = null;
  }

  async update_caso_escrito(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_escrito.last_run instanceof Date ? this._ultimo_caso_escrito.last_run.getTime() : 0;
    const end = Date.now();
    this._ultimo_caso_escrito.duration_ms = end - start;
    this._ultimo_caso_escrito.status = status;
  }

  async log_escritos(msg: string) {
    this._pushLog(this._casos_escritos_logs, msg);
  }

  // ====================================================================
  // 2. LÓGICA DE CASOS VERBALES (Nuevo)
  // ====================================================================

  async casos_verbales() {
    return {
      total_casos: this._casos_verbales,
      total_procesados: this._casos_verbales_procesados,
      total_error: this._casos_verbales_error,
      ultimo_caso: this._ultimo_caso_verbal,
      logs: this._casos_verbales_logs
    };
  }

  async count_casos_verbales() {
    this._casos_verbales++;
  }

  async count_casos_verbales_procesados() {
    this._casos_verbales_procesados++;
  }

  async count_casos_verbales_error() {
    this._casos_verbales_error++;
  }

  async set_caso_verbal(item: Partial<CasoMetric>) {
    this._ultimo_caso_verbal.rad_open = item.rad_open ?? "";
    this._ultimo_caso_verbal.last_run = item.last_run ?? null;
    this._ultimo_caso_verbal.duration_ms = 0;
    this._ultimo_caso_verbal.status = null;
  }

  async update_caso_verbal(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_verbal.last_run instanceof Date ? this._ultimo_caso_verbal.last_run.getTime() : 0;
    const end = Date.now();
    this._ultimo_caso_verbal.duration_ms = end - start;
    this._ultimo_caso_verbal.status = status;
  }

  async log_verbales(msg: string) {
    this._pushLog(this._casos_verbales_logs, msg);
  }

  // ====================================================================
  // 3. LÓGICA DE CASOS OV (Nuevo)
  // ====================================================================

  async casos_ov() {
    return {
      total_casos: this._casos_ov,
      total_procesados: this._casos_ov_procesados,
      total_error: this._casos_ov_error,
      ultimo_caso: this._ultimo_caso_ov,
      logs: this._casos_ov_logs
    };
  }

  async count_casos_ov() {
    this._casos_ov++;
  }

  async count_casos_ov_procesados() {
    this._casos_ov_procesados++;
  }

  async count_casos_ov_error() {
    this._casos_ov_error++;
  }

  async set_caso_ov(item: Partial<CasoMetric>) {
    this._ultimo_caso_ov.rad_open = item.rad_open ?? "";
    this._ultimo_caso_ov.last_run = item.last_run ?? null;
    this._ultimo_caso_ov.duration_ms = 0;
    this._ultimo_caso_ov.status = null;
  }

  async update_caso_ov(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_ov.last_run instanceof Date ? this._ultimo_caso_ov.last_run.getTime() : 0;
    const end = Date.now();
    this._ultimo_caso_ov.duration_ms = end - start;
    this._ultimo_caso_ov.status = status;
  }

  async log_ov(msg: string) {
    this._pushLog(this._casos_ov_logs, msg);
  }
}
