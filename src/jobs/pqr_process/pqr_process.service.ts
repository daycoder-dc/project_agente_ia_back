import { HttpException, HttpStatus, Inject, Injectable, Logger } from "@nestjs/common";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ProcessOvirtualDto } from "@app/bandeja/params/process_ovirtual_dto";
import { ProcessVerbalesDto } from "@app/bandeja/params/process_verbales_dto";
import { ProcessFisicoDto } from "@app/bandeja/params/process_fisico_dto";
import { PqrChecklistEntity } from "@app/bandeja/entity/pqr-checklist";
import { PqrHistorialEntity } from "@app/bandeja/entity/pqr-historial";
import { CHECKLIST_ITEMS } from "src/utils/pqr_checklist_items";
import { MetricsService } from "@app/metrics/metrics_service";
import { PqrChatEntity } from "@app/bandeja/entity/pqr-chat";
import { PqrCasoEntity } from "@app/bandeja/entity/pqr-caso";
import { PqrEstadoEnum } from "src/utils/pqr_estados_enum";
import { S3_CLIENT } from "@shared/aws-s3/aws-s3.module";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { Cron } from "@nestjs/schedule";
import { Exception } from "handlebars";
import { DataSource } from "typeorm";
import { lastValueFrom } from "rxjs";
import FormData from "form-data";
import path from "node:path";

@Injectable()
export class PqrProcessService {
  constructor(
    @Inject(S3_CLIENT) private readonly s3: S3Client,
    private readonly dts: DataSource,
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly metrics: MetricsService
  ) { this.login_mercurio() }

  private readonly logger = new Logger(PqrProcessService.name);
  private set_cookies: string[] = [];
  private casos_escritos_bussy = false;
  private casos_verbales_bussy = false;
  private casos_ov_bussy = false;

  /**
    * Ejecuta cada minuto, y realiza el procesamiento con el modelo.
  */
  @Cron("0 * * * * *", { disabled: process.env.SERVER_ENV == 'dev' })
  async casos_verbales_afinia() {
    if (this.casos_verbales_bussy == true) return;

    const query = await this.dts.query<any[]>(`
      select pu.id, pu.rad_open, pu.oficina_virtual, pu.verbales, rov.nombre_archivo, rov.clave_s3, pu.fecha_radicacion 
      from data_general.pqr_unificada pu
      left join data_general.registros_ov_s3 rov on rov.numero_reclamo_sgc = pu.rad_open
      where not exists (select 1 from hla_adm.pqr_caso pc where pc.origen_id = pu.id) 
      and pu.verbales = true
      and pu.tabla_origen in ('mercurio_afinia_verbales') 
      and pu.asunto in ('TMP', 'RECLAMO', 'RECLAMO PQRS VERBALES')
      and pu.tipo_pqr in ('Inconformidad con el consumo o producción facturado')
      order by pu.fecha_radicacion desc limit 1;
    `);

    for (const item of query) {
      this.metrics.count_casos_verbales();
      this.metrics.set_caso_verbal({ rad_open: item.rad_open, last_run: new Date() });
      this.metrics.log_verbales(`✅ [info] rad open verbales: ${item.rad_open} -- pendiente procesar`);

      this.casos_verbales_bussy = true;

      const current_time = new Date();
      const is_ov = item.oficina_virtual == true;

      await this.dts.transaction(async (manager) => {
        const caso = await manager.save(PqrCasoEntity, {
          pqr_cargada: is_ov,
          pqr_archivo_nombre: is_ov ? item?.nombre_archivo : null,
          pqr_archivo_ruta: is_ov ? item?.clave_s3 : null,
          pqr_archivo_tipo: is_ov ? 'application/pdf' : null,
          origen_id: item.id,
          procesando: true,
          estado_id: PqrEstadoEnum.PENDIENTE_PROCESAR
        });

        /** registro del historial de estado */
        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id, estado_id: PqrEstadoEnum.PENDIENTE_PROCESAR,
          marcado: true,
          fecha_marcado: current_time.toISOString()
        });

        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id,
          estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
        });

        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id,
          estado_id: PqrEstadoEnum.CARTA_PROYECTADA
        });

        for (const descripcion of CHECKLIST_ITEMS) {
          await manager.save(PqrChecklistEntity, { caso_id: caso.id, descripcion });
        }

        this.process_verbales(item.rad_open, caso.id);
      });
    }
  }

  /**
   * Ejecuta cada minuto, y realiza el procesamiento con el modelo.
   */
  @Cron("*/3 * * * * *", { disabled: process.env.SERVER_ENV == '' })
  async casos_escritos_afinia() {
    if (this.casos_escritos_bussy == true) return;

    const base = this.config.get<any>("mercurio.base");
    const bucket = this.config.get<any>("s3.bucket");
    const cookie = this.getCookie();

    if (cookie) {
      this.casos_escritos_bussy = true;

      const data = await this.dts.query<any[]>(`
        select pu.id, pu.rad_open, pu.oficina_virtual, pu.verbales, pu.fecha_radicacion, pu.rad_mercurio, pc.id as "caso_id"
        from data_general.pqr_unificada pu
        left join hla_adm.pqr_caso pc on pc.origen_id = pu.id
        where not exists (select 1 from hla_adm.pqr_caso pc2 where pc2.origen_id = pu.id and pc2.estado_id not in (1, 2))
        and (pu.verbales = false and pu.oficina_virtual = false)
        and pu.tabla_origen in ('mercurio_afinia_pendientes')
        and pu.asunto in ('TMP', 'RECLAMO')
        and pu.tipo_pqr in ('Inconformidad con el consumo o producción facturado')
        order by pc.estado_id, pu.fecha_radicacion desc limit 1;
      `);

      const registrar_caso = async (item: any, file_path: string, estado: PqrEstadoEnum) => {
        await this.dts.transaction(async (manager) => {
          const current_time = new Date();

          if (item.caso_id != null) {
            await manager.delete(PqrCasoEntity, { id: item.caso_id });
          }

          const caso = await manager.save(PqrCasoEntity, {
            pqr_cargada: true,
            pqr_archivo_nombre: `${item.rad_mercurio}.pdf`,
            pqr_archivo_ruta: file_path,
            pqr_archivo_tipo: 'application/pdf',
            origen_id: item.id,
            estado_id: estado
          });

          if (estado == PqrEstadoEnum.PENDIENTE_PROCESAR) {
            await manager.save(PqrHistorialEntity, {
              caso_id: caso.id,
              estado_id: PqrEstadoEnum.PENDIENTE_PROCESAR,
              marcado: true,
              fecha_marcado: current_time.toISOString()
            });

            await manager.save(PqrHistorialEntity, {
              caso_id: caso.id,
              estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
            });

            await manager.save(PqrHistorialEntity, {
              caso_id: caso.id,
              estado_id: PqrEstadoEnum.CARTA_PROYECTADA
            });

            for (const descripcion of CHECKLIST_ITEMS) {
              await manager.save(PqrChecklistEntity, { caso_id: caso.id, descripcion });
            }

            this.metrics.log_escritos(`✅ [info] rad open: ${item.rad_open} -- pqr registrada`);
            // this.process_fisico(caso.pqr_archivo_ruta, caso.pqr_archivo_nombre, caso.id, item.rad_open);
          }
        });
      }

      for (const item of data) {
        this.metrics.count_casos_escritos();
        this.metrics.set_caso_escrito({ rad_open: item.rad_open, last_run: new Date() });
        this.metrics.log_escritos(`✅ [info] rad open: ${item.rad_open} -- pendiente procesar`);

        try {
          const url = this.mercurio_url_builder("600001142310", item.rad_mercurio, 'R', 'D', '', '0');
          console.log(url);
          await lastValueFrom(this.http.get(url, { headers: { 'Cookie': cookie } }));
          this.metrics.log_escritos(`✅ [info] rad open: ${item.rad_open} -- mercurio pqr generado`);
        } catch (err) {
          this.metrics.log_escritos(`❌ [error] rad open: ${item.rad_open} -- mercurio pqr error: ${err?.toString()}`);
        }

        await this.sleep(3);

        try {
          const path_file = `${base}/imagenesapp/recibidos/${item.rad_mercurio}.pdf`;

          const res = await lastValueFrom(this.http.get(path_file, {
            headers: { 'Cookie': cookie },
            responseType: "arraybuffer"
          }));

          this.metrics.log_escritos(`✅ [info] rad open: ${item.rad_open} -- mercurio pqr descargado`);

          const file_buffer = Buffer.from(res.data);
          const folder = "Central_De_Escritos/Afinia/01_raw_data/escritas";
          const file_name = `${item.rad_open}_${this.timeStamp()}.pdf`;
          const file_path = path.join(folder, file_name);

          const command = new PutObjectCommand({
            Bucket: bucket,
            Key: file_path,
            Body: file_buffer,
            ContentType: "application/pdf",
            ContentDisposition: `attachment; filename="${file_name}"`
          });

          await this.s3.send(command);
          this.metrics.log_escritos(`✅ [info] rad open: ${item.rad_open} -- pqr cargado al bucket`);

          await registrar_caso(item, file_path, PqrEstadoEnum.PENDIENTE_PROCESAR);
        }
        catch (err) {
          this.metrics.count_casos_escritos_error();
          this.metrics.log_escritos(`❌ [error] rad open: ${item.rad_open} -- ${err?.toString()}`);

          await registrar_caso(item, "", PqrEstadoEnum.PROCESADO_ERROR);

          if (err instanceof HttpException) {
            if (err.getStatus() == HttpStatus.UNAUTHORIZED) {
              await this.login_mercurio();
            }
          }

          this.casos_escritos_bussy = false;
        }
      }
    }
  }

  /**
    * Ejecuta cada minuto, y realiza el procesamiento con el modelo.
  */
  @Cron("0 * * * * *", { disabled: process.env.SERVER_ENV == 'dev' })
  async casos_oficina_virtual_afinia() {
    if (this.casos_ov_bussy == true) return;

    const query = await this.dts.query<any[]>(`
      select pu.id, pu.rad_open, pu.oficina_virtual, pu.verbales, rov.nombre_archivo, rov.clave_s3, pu.fecha_radicacion 
      from data_general.pqr_unificada pu
      left join data_general.registros_ov_s3 rov on rov.numero_reclamo_sgc = pu.rad_open
      where not exists (select 1 from hla_adm.pqr_caso pc where pc.origen_id = pu.id) 
      and pu.oficina_virtual = true
      and pu.tabla_origen in ('mercurio_afinia_pendientes') 
      and pu.asunto in ('TMP', 'RECLAMO')
      and pu.tipo_pqr in ('Inconformidad con el consumo o producción facturado')
      order by pu.fecha_radicacion desc limit 1;
    `);

    for (const item of query) {
      this.casos_ov_bussy = true;

      this.metrics.count_casos_ov();
      this.metrics.set_caso_ov({ rad_open: item.rad_open, last_run: new Date() });
      this.metrics.log_ov(`✅ [info] rad open oficina virtual: ${item.rad_open} -- pendiente procesar`);

      const current_time = new Date();
      const is_ov = item.oficina_virtual == true;

      await this.dts.transaction(async (manager) => {
        const caso = await manager.save(PqrCasoEntity, {
          pqr_cargada: is_ov,
          pqr_archivo_nombre: is_ov ? item?.nombre_archivo : null,
          pqr_archivo_ruta: is_ov ? item?.clave_s3 : null,
          pqr_archivo_tipo: is_ov ? 'application/pdf' : null,
          origen_id: item.id,
          procesando: true,
          estado_id: PqrEstadoEnum.PENDIENTE_PROCESAR
        });

        /** registro del historial de estado */
        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id, estado_id: PqrEstadoEnum.PENDIENTE_PROCESAR,
          marcado: true,
          fecha_marcado: current_time.toISOString()
        });

        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id,
          estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
        });

        await manager.save(PqrHistorialEntity, {
          caso_id: caso.id,
          estado_id: PqrEstadoEnum.CARTA_PROYECTADA
        });

        for (const descripcion of CHECKLIST_ITEMS) {
          await manager.save(PqrChecklistEntity, { caso_id: caso.id, descripcion });
        }

        this.process_ov(item.rad_open, caso.id);
      });
    }
  }

  /**
   * limpia los casos residuales
    * Ejecuta una vez al día a las 5:00 a.m. - 10:00 a.m UTC
  */
  @Cron("0 0 10 * * *", { disabled: process.env.SERVER_ENV == 'dev' })
  async caso_pqr_clean() {
    try {
      await this.dts.query(`
        delete from hla_adm.pqr_caso pc 
        where pc.procesando = true and pc.fecha_systema < now();  
      `);

      await this.dts.query(`
        delete from hla_adm.pqr_caso pc 
        where pc.procesado_error = true;
      `);
    }
    catch (error) {
      this.logger.error(`✖️ [Error] no se pudo eliminar los casos pqr: ${error?.toString()}`);
    }
  }

  /**
   * Ejecuta cada hora, y realiza la validación y actualización de estado
   * para casos con carta proyectada
   */
  @Cron("0 */5 * * * *", { disabled: process.env.SERVER_ENV == 'dev' })
  async casos_carta_proyectada() {
    const query = await this.dts.query<any[]>(`
      select pc.id, pu.rad_open from hla_adm.pqr_caso pc 
      inner join data_general.pqr_unificada pu on pu.id = pc.origen_id
      inner join data_general.registros_response_s3 rrs on rrs.numero_reclamo_sgc = pu.rad_open
      where pc.estado_id = 3 order by pc.fecha_systema asc;
    `);

    for (const item of query) {
      await this.carta_proyectada(item.rad_open, item.id);
    }
  }

  private async process_verbales(rad_open: string, caso_id: number) {
    this.metrics.log_verbales(`✅ [info] Agente IA: ${rad_open} - varbales `);

    const base = this.config.get<string>("agente.endpoint");

    const data = {
      "rad_open": rad_open,
      "session_id": ""
    };

    await this.dts.transaction(async (manager) => {
      await manager.update(PqrCasoEntity, { id: caso_id }, { procesando: true });
    });

    const obs = this.http.post<ProcessVerbalesDto>(`${base}/process/verbales`, data, {
      timeout: 5 * 60 * 1000,
      maxRedirects: 5
    });

    obs.subscribe({
      next: async (res) => {
        const getDesicion = () => {
          const key = "Decision RDS (Tipología):";
          return res.data.checklist
            ?.find((item) => item.startsWith(key))
            ?.replace(key, "")
            ?.replace(/\[[A-Z]+\]$/, "")
            ?.trim() || null;
        }

        const clasificacion = [
          `1. ${res.data.processing_data?.claim_category}\n`,
          `2. ${res.data.processing_data?.claim_subcategory}\n`
        ].join("");

        const current_time = new Date();
        const desicion = getDesicion();
        const isPPruebas = desicion ? /[pendiente pruebas]+/gi.test(desicion) : false;

        this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, {
            rol: "model",
            nombre: "Agente",
            caso_id: caso_id,
            fecha: current_time.toISOString(),
            text: res.data?.welcome_message
          });

          await manager.update(PqrHistorialEntity, {
            caso_id: caso_id,
            estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
          }, { marcado: true, fecha_marcado: current_time.toISOString() });

          if (isPPruebas) {
            await manager.insert(PqrHistorialEntity, {
              caso_id: caso_id,
              estado_id: PqrEstadoEnum.PENDIENTE_PRUEBAS,
              marcado: true, 
              fecha_marcado: current_time.toISOString() });
          }

          const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
            .map((item) => item.split(":").at(0)?.toLowerCase()?.trim());

          const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
            .find({ where: { caso_id: caso_id } });

          for (const item of historico_checklist) {
            if (passed_items.some(it => it && (new RegExp(`[${it}]+`, 'i')).test(item.descripcion))) {
              await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
            }
          }

          await manager.update(PqrCasoEntity, { id: caso_id }, {
            agente_pclaves: res.data.processing_data?.keywords?.join(",") || null,
            agente_lectura: res.data.processing_data?.raw_text || null,
            agente_clasificacion: clasificacion,
            agente_decision: desicion || null,
            agente_session_id: res.data?.session_id || null,
            cliente_nombre: res.data.processing_data?.customer_name || null,
            cliente_nic: res.data.processing_data?.nic?.toString() || null,
            cliente_direccion: res.data.processing_data?.address || null,
            cliente_correo: res.data.processing_data?.contact_email || null,
            procesado: true,
            procesando: false,
            procesado_error: false,
            estado_id: isPPruebas ?
              PqrEstadoEnum.PENDIENTE_PRUEBAS :
              PqrEstadoEnum.PROCESADO_CLASIFICADO
          });

          this.metrics.count_casos_verbales_procesados();
          this.metrics.update_caso_verbal("SUCCESS");
          this.metrics.log_verbales(`✅ [info] rad open: ${rad_open} -- procesado - clasificado`);

          this.casos_verbales_bussy = false;
        });
      },
      error: (error) => {
        this.metrics.update_caso_verbal("FAILURE");
        this.metrics.count_casos_verbales_error();
        this.metrics.log_verbales(`✖️ [Error] rad open: ${rad_open} -- ${error.response?.data["detail"]}`);

        this.casos_verbales_bussy = false;

        this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true, procesando: false });
        });
      }
    });
  }

  private async process_ov(rad_open: string, caso_id: number) {
    this.metrics.log_ov(`✅ [info] Agente IA: ${rad_open} - oficina virtual `);

    const base = this.config.get<string>("agente.endpoint");

    const data = {
      "rad_open": rad_open,
      "session_id": ""
    };

    await this.dts.transaction(async (manager) => {
      await manager.update(PqrCasoEntity, { id: caso_id }, { procesando: true });
    });

    const obs = this.http.post<ProcessOvirtualDto>(`${base}/process/ov`, data, {
      timeout: 5 * 60 * 1000,
      maxRedirects: 5
    });

    obs.subscribe({
      next: async (res) => {
        const getDesicion = () => {
          const key = "Decision RDS (Tipología):";
          return res.data.checklist
            ?.find((item) => item.startsWith(key))
            ?.replace(key, "")
            ?.replace(/\[[A-Z]+\]$/, "")
            ?.trim() || null;
        }

        const clasificacion = [
          `1. ${res.data.processing_data?.claim_category}\n`,
          `2. ${res.data.processing_data?.claim_subcategory}\n`
        ].join("");

        const current_time = new Date();
        const desicion = getDesicion();
        const isPPruebas = desicion ? /[pendiente pruebas]+/gi.test(desicion) : false;

        this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, {
            rol: "model",
            nombre: "Agente",
            caso_id: caso_id,
            fecha: current_time.toISOString(),
            text: res.data?.welcome_message
          });

          await manager.update(PqrHistorialEntity, {
            caso_id: caso_id,
            estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
          }, { marcado: true, fecha_marcado: current_time.toISOString() });

          if (isPPruebas) {
            await manager.insert(PqrHistorialEntity, {
              caso_id: caso_id,
              estado_id: PqrEstadoEnum.PENDIENTE_PRUEBAS,
              marcado: true, 
              fecha_marcado: current_time.toISOString() });
          }

          const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
            .map((item) => item.split(":").at(0)?.toLowerCase()?.trim());

          const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
            .find({ where: { caso_id: caso_id } });

          for (const item of historico_checklist) {
            if (passed_items.some(it => it && (new RegExp(`[${it}]+`, 'i')).test(item.descripcion))) {
              await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
            }
          }

          await manager.update(PqrCasoEntity, { id: caso_id }, {
            agente_pclaves: res.data.processing_data?.keywords?.join(",") || null,
            agente_lectura: res.data.processing_data?.raw_text || null,
            agente_clasificacion: clasificacion,
            agente_decision: desicion || null,
            agente_session_id: res.data?.session_id || null,
            cliente_nombre: res.data.processing_data?.customer_name || null,
            cliente_nic: res.data.processing_data?.nic?.toString() || null,
            cliente_direccion: res.data.processing_data?.address || null,
            cliente_correo: res.data.processing_data?.contact_email || null,
            procesado: true,
            procesando: false,
            procesado_error: false,
            estado_id: isPPruebas ?
              PqrEstadoEnum.PENDIENTE_PRUEBAS :
              PqrEstadoEnum.PROCESADO_CLASIFICADO
          });

          this.metrics.count_casos_ov_procesados();
          this.metrics.update_caso_ov("SUCCESS");
          this.metrics.log_ov(`✅ [info] rad open: ${rad_open} -- procesado - clasificado`);

          this.casos_ov_bussy = false;
        });
      },
      error: (error) => {
        this.metrics.count_casos_ov_error();
        this.metrics.update_caso_ov("FAILURE");
        this.metrics.log_ov(`✖️ [Error] rad open: ${rad_open} -- ${error.response?.data["detail"]}`);

        this.casos_ov_bussy = false;

        this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true, procesando: false });
        });
      }
    });
  }

  private async process_fisico(ruta_archivo: string, nombre_archivo: string, caso_id: number, rad_open: string) {
    this.metrics.log_escritos(`✅ [info] rad open: ${rad_open} - petición Agente IA`);

    const base = this.config.get<string>("agente.endpoint");
    const bucket = this.config.get<any>("s3.bucket");

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: ruta_archivo
    });

    const { Body } = await this.s3.send(command);

    if (!Body) {
      throw new Exception("No se encontró el archivo en S3");
    }

    const file = await Body.transformToByteArray();

    const data = new FormData();
    data.append("pdf_file", Buffer.from(file), nombre_archivo);
    data.append("rad_open", rad_open);
    data.append("session_id", "");

    await this.dts.transaction(async (manager) => {
      await manager.update(PqrCasoEntity, { id: caso_id }, { procesando: true });
    });

    const obs = this.http.post<ProcessFisicoDto>(`${base}/process/fisico`, data, {
      headers: data.getHeaders(),
      timeout: 5 * 60 * 1000,
      maxRedirects: 5
    });

    obs.subscribe({
      next: async (res) => {
        const getDesicion = () => {
          const key = "Decision RDS (Tipología):";
          return res.data.checklist
            ?.find((item) => item.startsWith(key))
            ?.replace(key, "")
            ?.replace(/\[[A-Z]+\]$/, "")
            ?.trim() || null;
        }

        const clasificacion = [
          `1. ${res.data.processing_data?.claim_category}\n`,
          `2. ${res.data.processing_data?.claim_subcategory}\n`
        ].join("");

        const current_time = new Date();
        const desicion = getDesicion();
        const isPPruebas = desicion ? /[pendiente pruebas]+/gi.test(desicion) : false;

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, {
            rol: "model",
            nombre: "Agente",
            caso_id: caso_id,
            fecha: current_time.toISOString(),
            text: res.data?.welcome_message
          });

          await manager.update(PqrHistorialEntity, {
            caso_id: caso_id,
            estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
          }, { marcado: true, fecha_marcado: current_time.toISOString() });

          if (isPPruebas) {
            await manager.insert(PqrHistorialEntity, {
              caso_id: caso_id,
              estado_id: PqrEstadoEnum.PENDIENTE_PRUEBAS,
              marcado: true, 
              fecha_marcado: current_time.toISOString() });
          }

          const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
            .map((item) => item.split(":").at(0)?.toLowerCase()?.trim());

          const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
            .find({ where: { caso_id: caso_id } });

          for (const item of historico_checklist) {
            if (passed_items.some(it => it && (new RegExp(`[${it}]+`, 'i')).test(item.descripcion))) {
              await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
            }
          }

          await manager.update(PqrCasoEntity, { id: caso_id }, {
            agente_pclaves: res.data.processing_data?.keywords.join(",") || null,
            agente_lectura: res.data.processing_data?.raw_text || null,
            agente_clasificacion: clasificacion,
            agente_decision: desicion || null,
            agente_session_id: res.data?.session_id || null,
            cliente_nombre: res.data.processing_data?.customer_name || null,
            cliente_nic: res.data.processing_data?.nic?.toString() || null,
            cliente_direccion: res.data.processing_data?.address || null,
            cliente_correo: res.data.processing_data?.contact_email || null,
            procesado: true,
            procesando: false,
            procesado_error: false,
            estado_id: isPPruebas ?
              PqrEstadoEnum.PENDIENTE_PRUEBAS :
              PqrEstadoEnum.PROCESADO_CLASIFICADO
          });
        });

        this.casos_escritos_bussy = false;
        
        this.metrics.count_casos_escritos_procesados();
        this.metrics.log_escritos(`✅ [info] rad open: ${rad_open} -- procesado - clasificado`);
        this.metrics.update_caso_escrito("SUCCESS");
      },
      error: async (error) => {
        this.metrics.update_caso_escrito("FAILURE");
        this.metrics.count_casos_escritos_error();
        this.metrics.log_escritos(`✖️ [Error] rad open: ${rad_open} -- ${error.response?.data["detail"]}`);

        this.casos_escritos_bussy = false;

        await this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true });
        });
      }
    });
  }

  private async carta_proyectada(rad_open: string, caso_id: number) {
    const pqr_caso = await this.dts.getRepository(PqrCasoEntity)
      .createQueryBuilder("pqr")
      .leftJoinAndSelect("pqr.origen", "origen")
      .leftJoinAndSelect("origen.registro_carta", "registro_carta")
      .where("pqr.eliminado = false and pqr.id = :caso_id", { caso_id })
      .getOne();

    if (pqr_caso && pqr_caso.estado_id == PqrEstadoEnum.PROCESADO_CLASIFICADO) {
      pqr_caso.origen?.registro_carta?.sort((a, b) => a.version_archivo - b.version_archivo);

      const carta_ruta = pqr_caso.origen?.registro_carta?.at(-1)?.clave_s3 || null;
      const current_time = new Date();

      if (carta_ruta) {
        await this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: pqr_caso.id }, {
            estado_id: PqrEstadoEnum.CARTA_PROYECTADA,
            carta_url: carta_ruta
          });

          await manager.update(PqrHistorialEntity, {
            caso_id: pqr_caso.id,
            estado_id: PqrEstadoEnum.CARTA_PROYECTADA
          }, { marcado: true, fecha_marcado: current_time.toISOString() });

          this.logger.log(`✅ [info] rad open: ${rad_open} - carta proyectada`);
        });
      }
    }
  }

  private async login_mercurio() {
    if (process.env.SERVER_ENV == '') return;
    
    const base = this.config.get<any>("mercurio.base");
    const user = this.config.get<any>("mercurio.user");
    const pass = this.config.get<any>("mercurio.pass");

    this.set_cookies.splice(0, this.set_cookies.length);

    const form = new URLSearchParams();
    form.append("usuario", user);
    form.append("contrasena", pass);
    form.append("navegador", "mf");
    form.append("helperContrasena", "");

    const obs = this.http.post(`${base}/mercurio/servlet/ValidaLogon`, form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    obs.subscribe({
      next: async (res) => {
        this.setCookie(res.headers["set-cookie"])
        this.logger.log('✅ [info] Mercurio login exitoso, cookie guardada. 👍');
      },
      error: (err) => {
        this.setCookie([]);

        this.logger.error(`✖️ [error] Login no exitoso -- ${err?.toString()}`);
        this.logger.log("⌛ Reintentando login en 5 minutos ...");

        setTimeout(() => {
          this.login_mercurio();
        }, 5000);
      }
    })
  }

  private mercurio_url_builder(id_doc: string, id_doc_empresa: string, tip_doc: string, fuente: string, cod_indice: string, fech_firma: string) {
    const base = this.config.get<string>("mercurio.base");
    const now = new Date();

    if (fuente == 'P') {
      if (fech_firma == '0') {
        const url = new URL("mercurio/servlet/TransaccionCarta", base);
        url.searchParams.append("operacion", "PRELIMINARMODIFICARDOC");
        url.searchParams.append("iddocumento", id_doc);
        url.searchParams.append("tipdocumento", tip_doc);
        url.searchParams.append("now", now.toString());

        return url.toString();
      }
    }
    else if (fuente == 'F') {
      if (fech_firma == '0') {
        const url = new URL("mercurio/IndiceServlet", base);
        url.searchParams.append("operacion", "14");
        url.searchParams.append("codIndice", cod_indice);
        url.searchParams.append("idDocumento", id_doc);
        url.searchParams.append("tipoDocumento", tip_doc);
        url.searchParams.append("now", now.toString());

        return url.toString();
      }
    }

    const url = new URL("mercurio/servlet/TraerImagen", base);
    url.searchParams.append("documento", id_doc);
    url.searchParams.append("tipoDocumento", tip_doc);
    url.searchParams.append("idDocEmpresa", id_doc_empresa);
    url.searchParams.append("now", now.toString());
    url.searchParams.append("fuente", fuente);
    url.searchParams.append("imagenConsulta", 'S');

    return url.toString();
  }

  private setCookie(setCookieHeader: string[] | undefined) {
    if (setCookieHeader) {
      this.set_cookies.push(...setCookieHeader);
    }
  }

  private getCookie() {
    const match = this.set_cookies.find(cookie => cookie.match(/JSESSIONID=([^;]+)/));

    if (match) {
      const cookie = match
        .split(";")
        .map(it => it.trim())
        .find(cookie => cookie.match(/JSESSIONID=([^;]+)/));

      if (cookie) {
        return cookie;
      }
    }

    return null;
  }

  private async sleep(seconds: number) {
    return new Promise((res) => {
      setTimeout(() => {
        res(true)
      }, seconds * 1000)
    });
  }

  private timeStamp() {
    const date = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDay());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());

    return `${year}${month}${day}_${hours}${minutes}${seconds}`;
  }
}
