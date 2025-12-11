import { Injectable, Logger } from '@nestjs/common';

// Definición de la estructura de métricas para el último caso
export type CasoMetric = {
  rad_open: string, 
  last_run: Date | null,
  duration_ms: number,
  status: 'SUCCESS' | 'FAILURE' | null,
}

export type statusCaso = "DISABLE" | "ENABLE";

@Injectable()
export class MetricsAfiniaService {
  private readonly logger = new Logger(MetricsAfiniaService.name);
  
  // --- MÉTRICAS: CASOS ESCRITOS ---
  private _casos_escritos = 0;
  private _casos_escritos_procesados = 0;
  private _casos_escritos_error = 0;
  private _casos_escritos_logs: string[] = [];
  public _casos_escritos_status: statusCaso = "ENABLE";
  public _casos_escritos_bussy = false;
  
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
  public _casos_verbales_status: statusCaso = "ENABLE";
  public _casos_verbales_bussy = false;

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
  public _casos_ov_status: statusCaso = "ENABLE";
  public _casos_ov_bussy = false;

  private readonly _ultimo_caso_ov: CasoMetric = {
    rad_open: "",
    last_run: null,
    duration_ms: 0,
    status: null
  };

  // --- MÉTRICAS: CARTAS PROYECTADAS
  private _cartas = 0;
  private _cartas_logs: string[] = [];
  public _cartas_bussy = false;

  // --- FUNCIÓN UTILITARIA (Manejo de Logs) ---
  private _pushLog(logsArray: string[], msg: string): void {
    const timestampedMsg = `[${new Date().toISOString()}] ${msg}`;
    if (logsArray.length >= 99) {
      logsArray.shift(); // Elimina el log más antiguo
    }
    
    logsArray.push(timestampedMsg);
    this.logger.log(msg);
  }

  // ====================================================================
  // 1. LÓGICA DE CASOS ESCRITOS (Basado en tu código original)
  // ====================================================================

  casos_escritos() {
    return {
      status: this._casos_escritos_status,
      is_bussy: this._casos_escritos_bussy,
      total_casos: this._casos_escritos,
      total_procesados: this._casos_escritos_procesados,
      total_error: this._casos_escritos_error,
      ultimo_caso: this._ultimo_caso_escrito,
      logs: this._casos_escritos_logs.reverse()
    };
  }

  count_casos_escritos() {
    this._casos_escritos++;
  }

  count_casos_escritos_procesados() {
    this._casos_escritos_procesados++;
  }

  count_casos_escritos_error() {
    this._casos_escritos_error++;
  }

  set_caso_escrito(item: Partial<CasoMetric>) {
    if (item.rad_open) this._ultimo_caso_escrito.rad_open = item.rad_open;
    if (item.last_run) this._ultimo_caso_escrito.last_run = item.last_run;
    if (item.duration_ms) this._ultimo_caso_escrito.duration_ms = item.duration_ms;
    if (item.status) this._ultimo_caso_escrito.status = item.status;
  }

  update_caso_escrito(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_escrito.last_run instanceof Date ? 
      this._ultimo_caso_escrito.last_run.getTime() : 0;

    const end = Date.now();

    this._ultimo_caso_escrito.duration_ms = end - start;
    this._ultimo_caso_escrito.status = status;
  }

  log_escritos(msg: string) {
    this._pushLog(this._casos_escritos_logs, msg);
  }

  casos_escritos_reset() {
    this._casos_escritos = 0;
    this._casos_escritos_procesados = 0;
    this._casos_escritos_error = 0;
    this._casos_escritos_logs = [];

    this._ultimo_caso_escrito.rad_open = "";
    this._ultimo_caso_escrito.last_run = null;
    this._ultimo_caso_escrito.duration_ms = 0;
    this._ultimo_caso_escrito.status = null;

    return {
      message: "reset successfull",
      caso: this.casos_escritos()
    }
  }

  casos_escritos_status(status:statusCaso) {
    this._casos_escritos_status = status;
    return this.casos_escritos();
  }

  // ====================================================================
  // 2. LÓGICA DE CASOS VERBALES
  // ====================================================================

  casos_verbales() {
    return {
      status: this._casos_verbales_status,
      is_bussy: this._casos_verbales_bussy,
      total_casos: this._casos_verbales,
      total_procesados: this._casos_verbales_procesados,
      total_error: this._casos_verbales_error,
      ultimo_caso: this._ultimo_caso_verbal,
      logs: this._casos_verbales_logs.reverse()
    };
  }

  count_casos_verbales() {
    this._casos_verbales++;
  }

  count_casos_verbales_procesados() {
    this._casos_verbales_procesados++;
  }

  count_casos_verbales_error() {
    this._casos_verbales_error++;
  }

  set_caso_verbal(item: Partial<CasoMetric>) {
    if (item.rad_open) this._ultimo_caso_verbal.rad_open = item.rad_open;
    if (item.last_run) this._ultimo_caso_verbal.last_run = item.last_run;
    if (item.duration_ms) this._ultimo_caso_verbal.duration_ms = item.duration_ms;
    if (item.status) this._ultimo_caso_verbal.status = item.status;
  }

  update_caso_verbal(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_verbal.last_run instanceof Date ? 
      this._ultimo_caso_verbal.last_run.getTime() : 0;

    const end = Date.now();

    this._ultimo_caso_verbal.duration_ms = end - start;
    this._ultimo_caso_verbal.status = status;
  }

  log_verbales(msg: string) {
    this._pushLog(this._casos_verbales_logs, msg);
  }

  casos_verbales_reset() {
    this._casos_verbales = 0;
    this._casos_verbales_procesados = 0;
    this._casos_verbales_error = 0;
    this._casos_verbales_logs = [];

    this._ultimo_caso_verbal.rad_open = "";
    this._ultimo_caso_verbal.last_run = null;
    this._ultimo_caso_verbal.duration_ms = 0;
    this._ultimo_caso_verbal.status = null;

    return {
      message: "reset successfull",
      caso: this.casos_verbales()
    }
  }

  casos_verbales_status(status:statusCaso) {
    this._casos_verbales_status = status; 
    return this.casos_verbales();
  }

  // ====================================================================
  // 3. LÓGICA DE CASOS OV
  // ====================================================================

  casos_ov() {
    return {
      status: this._casos_ov_status,
      is_bussy: this._casos_ov_bussy,
      total_casos: this._casos_ov,
      total_procesados: this._casos_ov_procesados,
      total_error: this._casos_ov_error,
      ultimo_caso: this._ultimo_caso_ov,
      logs: this._casos_ov_logs.reverse()
    };
  }

  count_casos_ov() {
    this._casos_ov++;
  }

  count_casos_ov_procesados() {
    this._casos_ov_procesados++;
  }

  count_casos_ov_error() {
    this._casos_ov_error++;
  }

  set_caso_ov(item: Partial<CasoMetric>) {
    if (item.rad_open) this._ultimo_caso_ov.rad_open = item.rad_open;
    if (item.last_run) this._ultimo_caso_ov.last_run = item.last_run;
    if (item.duration_ms) this._ultimo_caso_ov.duration_ms = item.duration_ms;
    if (item.status) this._ultimo_caso_ov.status = item.status;
  }

  update_caso_ov(status: 'SUCCESS' | 'FAILURE') {
    const start = this._ultimo_caso_ov.last_run instanceof Date ? 
      this._ultimo_caso_ov.last_run.getTime() : 0;

    const end = Date.now();

    this._ultimo_caso_ov.duration_ms = end - start;
    this._ultimo_caso_ov.status = status;
  }

  log_ov(msg: string) {
    this._pushLog(this._casos_ov_logs, msg);
  }

  casos_ov_reset() {
    this._casos_ov = 0;
    this._casos_ov_procesados = 0;
    this._casos_ov_error = 0;
    this._casos_ov_logs = [];

    this._ultimo_caso_ov.rad_open = "";
    this._ultimo_caso_ov.last_run = null;
    this._ultimo_caso_ov.duration_ms = 0;
    this._ultimo_caso_ov.status = null;

    return {
      message: "reset successfull",
      caso: this.casos_ov()
    } 
  }

  casos_ov_status(status:statusCaso) {
    this._casos_ov_status = status;
    return this.casos_ov();
  }

  // ====================================================================
  // 3. LÓGICA DE CARTAS PROYECTAS
  // ====================================================================

  cartas_proyectadas() {
    return {
      total_cartas: this._cartas,
      logs: this._cartas_logs
    }
  }

  count_carta_proyectada() {
    this._cartas++;
  }

  log_carta_proyectada(msg: string) {
    this._pushLog(this._cartas_logs, msg);
  }
}
