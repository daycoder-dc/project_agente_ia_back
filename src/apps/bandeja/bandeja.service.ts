import { BadRequestException, HttpException, HttpStatus, 
  Inject, Injectable, InternalServerErrorException, Logger, StreamableFile} from "@nestjs/common";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PqrRegistrosEscritasS3 } from "./entity/pqr_registros_escritas_s3";
import { EventsGatewaySocket } from "@shared/events-gateway/events-gateway";
import { PqrRegistrosVerbalesS3 } from "./entity/pqr_registros_verbales_s3";
import { PqrRegistroOvS3Entity } from "./entity/pqr_registros_ov_s3";
import { BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { PqrUnificadaEntity } from "./entity/pqr_unificada";
import { ISessionUsuario } from "@app/auth/auth.service";
import { S3_CLIENT } from "@shared/aws-s3/aws-s3.module";
import { ChatAnexosDto } from "./params/chat_anexos_dto";
import { ExcelService } from "@service/excel-service";
import { EscritosServices } from "./escritas.service";
import { PqrEstadoEntity } from "./entity/pqr-estado";
import { VerbalesService } from "./verbales.service";
import { OVirtualService } from "./ovirtual.service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { ChatDto } from "./params/chat_dto";
import { PassThrough } from "node:stream";
import { randomUUID } from "node:crypto";
import { lastValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";
import { Response } from "express";
import FormData from "form-data";
import archiver from "archiver";
import path from "node:path";

@Injectable()
export class BandejaService {
  constructor(
    @Inject(S3_CLIENT) private readonly s3: S3Client,
    private readonly gateway: EventsGatewaySocket,
    private readonly escritos: EscritosServices,
    private readonly verbales: VerbalesService,
    private readonly ovirtual: OVirtualService,
    private readonly config: ConfigService,
    private readonly excel: ExcelService,
    private readonly http: HttpService,
    private readonly dts: DataSource,
  ) { }

  private readonly logger = new Logger(BandejaService.name);

  async get_chat(caso_id: number) {
    const chat = await this.dts.getRepository(PqrChatEntity)
      .find({ where: { caso_id, eliminado: false } });

    return chat?.map(item => ({
      id: item.id,
      rol: item.rol,
      nombre: item.nombre,
      text: item.text,
      archivo_nombre: item.archivo_nombre,
      archivo_url: item.archivo_url,
      archivo_type: item.archivo_type,
      fecha: item.fecha,
    })) || [];
  }

  async findAll(session:ISessionUsuario): Promise<BandejaDto[]> {
    this.logger.debug("(Waiting) Consultando bandeja de entrada ...");

    const proyecto = session.data.proyecto.nombre;
    const filtro_tabla: Record<string, string> = {
      "Afinia": "pu.tabla_origen in ('mercurio_afinia_pendientes', 'mercurio_afinia_verbales')",
      "Aire": "pu.tabla_origen = 'mercurio_aire_pendientes'"
    };

    const filtro_area = session.data.area == null ? 
      filtro_tabla[proyecto]
      : session.data.area == "verbales" ? 
      filtro_tabla[proyecto].concat(" and pu.verbales = true") 
      : filtro_tabla[proyecto].concat("and pu.verbales = false");

    const data = await this.dts.getRepository(PqrUnificadaEntity).createQueryBuilder("pu")
      .leftJoinAndSelect("pu.caso", "caso", "caso.eliminado = false")
      .leftJoinAndSelect("caso.estado", "estado")
      .where(filtro_area)
      .andWhere("pu.asunto in ('TMP', 'RECLAMO', 'RECLAMO PQRS VERBALES')")
      .andWhere("pu.tipo_pqr in ('Inconformidad con el consumo o producción facturado', 'Cobros por conexión, reconexión, reinstalación')")
      .getMany();

    this.logger.debug("(OK) Datos de la bandeja de entrada obtenidos");

    const toISODate = (date: Date | string | null) => {
      if (date == null) {
        return null;
      }

      const _date = (date instanceof Date) ? date : new Date(date);
      const year = _date.getFullYear();
      const month = String(_date.getMonth() + 1).padStart(2, '0');
      const day = String(_date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    return data.map(item => ({
      id: item.id,
      tabla_origen: item.tabla_origen,
      rad_open: item.rad_open,
      rad_mercurio: item.rad_mercurio,
      asunto: item.asunto,
      tipo_pqr: item.tipo_pqr,
      nic: item.nic,
      dias_habiles: item.dia_habiles,
      fecha_vencimiento: toISODate(item.fecha_vencimiento),
      fecha_radicacion: toISODate(item.fecha_radicacion),
      resumen_caso: item.observacion,
      verbales: item.verbales,
      oficina_virtual: item.oficina_virtual,
      carta_url: item.caso?.carta_url || null,
      desicion: item.caso?.agente_decision || null,
      pasos: item.pasos,
      estado_agente: item.verbales == true || item.oficina_virtual == true ?
        item.caso?.estado?.descripcion || "Pendiente Procesar" :
        item.caso?.estado?.descripcion || "Pendiente pdf. PQR",
      estado_agente_color: item.caso?.estado?.color || "secondary"
    }));
  }

  async fineOne(session: ISessionUsuario, id: number): Promise<BandejaPqrInfoDto> {
    try {
      this.logger.debug("(Waiting) [Estados] query ...");

      const pqrEstado = await this.get_pqr_estado();

      this.logger.debug("(OK) [Estados] query");
      this.logger.debug("(Waiting) [Pqr] query ...");

      const pqr_caso = await this.dts.getRepository(PqrCasoEntity)
        .createQueryBuilder("pqr")
        .leftJoinAndSelect("pqr.estado", "estado")
        .leftJoinAndSelect("pqr.historial", "historial", "historial.eliminado = false")
        .leftJoinAndSelect("historial.estado", "estado_h")
        .leftJoinAndSelect("pqr.chat", "chat", "chat.eliminado = false")
        .leftJoinAndSelect("pqr.checklist", "checklist")
        .leftJoinAndSelect("pqr.origen", "origen")
        .leftJoinAndSelect("origen.registros_ov", "ov", "ov.tipo_contenido = 'pdf'")
        .leftJoinAndSelect("origen.registro_carta", "registro_carta")
        .where("pqr.eliminado = false")
        .andWhere("pqr.origen_id = :id", { id })
        .getOne();

      if (pqr_caso == null) {

        this.logger.debug("(Fail) [Pqr] query");
        this.logger.debug("(Waiting) [Pqr origin] query ...");

        const pqrOrigen = await this.dts.getRepository(PqrUnificadaEntity)
          .createQueryBuilder("puni")
          .leftJoinAndSelect("puni.registros_ov", "registros_ov", "registros_ov.tipo_contenido = 'pdf'")
          .where("puni.id = :id", { id })
          .getOne();

        if (pqrOrigen == null) {
          throw new BadRequestException("No se pudo cargar la información de la pqr.");
        }

        this.logger.debug("(OK) [Pqr origin]");
        this.logger.debug("(Waiting) [Pqr] inserting ...");
        
        await this.dts.transaction(async (manager) => {
          const current_time = new Date();
          const is_ov = pqrOrigen.oficina_virtual == true;
          const is_vb = pqrOrigen.verbales == true;

          const caso = await manager.save(PqrCasoEntity, {
            pqr_cargada: is_ov,
            pqr_archivo_nombre: is_ov ? pqrOrigen.registros_ov?.nombre_archivo : null,
            pqr_archivo_ruta: is_ov ? pqrOrigen.registros_ov?.clave_s3 : null,
            pqr_archivo_tipo: is_ov ? 'application/pdf' : null,
            origen_id: id,
            estado_id: is_vb || is_ov ?
              pqrEstado['Pendiente Procesar'] :
              pqrEstado['Pendiente pdf. PQR']
          });

          this.logger.debug("(OK) [Pqr] inserted");
          this.logger.debug("(Wating) [Historico] inserting ...");

          {
            switch (caso.estado_id) {
              case pqrEstado["Pendiente pdf. PQR"]:
                await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEstado['Pendiente Procesar'] });
                break;
              case pqrEstado["Pendiente Procesar"]:
                await manager.save(PqrHistorialEntity, { 
                  caso_id: caso.id, estado_id: pqrEstado['Pendiente Procesar'], 
                  marcado: true,
                  fecha_marcado: current_time.toISOString()
                });
              }

              await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEstado['Procesado - Clasificado'] });
              await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEstado['Carta Proyectada'] });

            this.logger.debug("(OK) [Historico] inserted");
          }

          this.logger.debug("(Waiting) [Checklist] inserting ...");

          {
            const items = [
              "Nombre del reclamante", "NIC", "Correo electrónico", 
              "Dirección fisíca", "Ortografía", "Sintaxis", "Texo legal"
            ];
  
            for (const descripcion of items) {
              await manager.save(PqrChecklistEntity, { caso_id: caso.id, descripcion });
              this.logger.debug(`(OK) [Checklist]: item -> ${descripcion} inserted`);
            }
          }
        });

        return this.fineOne(session, id);
      }

      this.logger.debug("(OK) [Pqr] query");

      /** Cargue de la carta proyectada */
      if (pqr_caso.estado_id == pqrEstado["Procesado - Clasificado"]) {
        
        pqr_caso.origen?.registro_carta?.sort((a, b) => a.version_archivo - b.version_archivo);
        const carta_ruta = pqr_caso.origen?.registro_carta?.at(-1)?.clave_s3 || null;
        const current_time = new Date();

        if (carta_ruta) {

          this.logger.debug("(init) [Carta proyectada] ...");
          this.logger.debug("(Waiting) [Pqr] updating ...");

          await this.dts.transaction(async (manager) => {
            await manager.update(PqrCasoEntity, { id: pqr_caso.id }, {
              estado_id: pqrEstado["Carta Proyectada"],
              carta_url: carta_ruta
            });
            
            this.logger.debug("(OK) [Pqr] updated");
            this.logger.debug("(Waiting) [Historico] updating ...");

            await manager.update(PqrHistorialEntity, { 
              caso_id: pqr_caso.id, 
              estado_id: pqrEstado["Carta Proyectada"] 
            }, { marcado: true, fecha_marcado: current_time.toISOString() });

            this.logger.debug("(OK) [Historico] updated");
          });

          this.logger.debug("(Finish) [Carta proyectada]");

          return this.fineOne(session, id);
        }
      }

      /** Validación para los casos de verbales y oficina virtual */
      if (pqr_caso.procesado_error == true || (pqr_caso.procesado == false && pqr_caso.procesando == false)) {
        if (pqr_caso.origen.verbales == true && pqr_caso.origen.rad_open) {
          this.verbales.processing_verbales(session, pqr_caso.origen.rad_open, pqr_caso.id, pqrEstado);
        }
        else if (pqr_caso.origen.oficina_virtual == true && pqr_caso.pqr_cargada && pqr_caso.origen.rad_open) {
          this.ovirtual.processsing_ov(session, pqr_caso.origen.rad_open, pqr_caso.id, pqrEstado);
        }
        else {
          if (pqr_caso.pqr_archivo_ruta && pqr_caso.pqr_archivo_nombre) {
            this.escritos.process_fisico(session, pqr_caso.pqr_archivo_ruta, pqr_caso.pqr_archivo_nombre, pqr_caso.id, pqr_caso.origen.rad_open!, pqrEstado)
          }
        }
      }

      return {
        id: pqr_caso?.id || null,
        agente_lectura: pqr_caso?.agente_lectura || null,
        agente_pclaves: pqr_caso?.agente_pclaves?.split(",") || null,
        agente_clasificacion: pqr_caso?.agente_clasificacion || null,
        agente_decision: pqr_caso?.agente_decision || null,
        cliente_nombre: pqr_caso?.cliente_nombre || null,
        cliente_nic: pqr_caso?.cliente_nic || null,
        cliente_direccion: pqr_caso?.cliente_direccion || null,
        cliente_correo: pqr_caso?.cliente_correo || null,
        carta_url: pqr_caso?.carta_url || null,
        pqr_cargada: pqr_caso?.pqr_cargada || false,
        pqr_url: pqr_caso?.pqr_archivo_ruta || null,
        is_oficina_virtual: pqr_caso?.origen?.oficina_virtual || false,
        is_verbales: pqr_caso?.origen?.verbales || false,
        estado: {
          id: pqr_caso?.estado?.id || null,
          descripcion: pqr_caso?.estado?.descripcion || null
        },
        historial: pqr_caso?.historial?.map(item => ({
          id: item.id,
          estado_id: item.estado.id,
          estado: item.estado.descripcion,
          marcado: item.marcado,
          fecha_marcado: item.fecha_marcado
        })) || [],
        chat: pqr_caso?.chat?.map(item => ({
          id: item.id,
          rol: item.rol,
          nombre: item.nombre,
          text: item.text,
          archivo_nombre: item.archivo_nombre,
          archivo_url: item.archivo_url,
          archivo_type: item.archivo_type,
          fecha: item.fecha,
        })) || [],
        checklist: pqr_caso?.checklist?.map(item => ({
          id: item.id,
          descripcion: item.descripcion,
          marcado: item.marcado
        })) || []
      };
    }
    catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString());
    }
  }

  async chat(session: ISessionUsuario, dto: string, attachment?: Express.Multer.File,) {
    try {
      this.logger.debug("(Waiting) [Pqr] - query ...");

      const chat: ChatDto = JSON.parse(dto);
      const pqrCaso = await this.dts.getRepository(PqrCasoEntity).findOne({
        relations: { origen: true },
        where: { id: chat.id, eliminado: false }
      });
      
      if (pqrCaso == null) {
        throw new BadRequestException("No se encontró caso relacionado.");
      }

      this.logger.debug("(OK) [Pqr] - query");
      
      if (attachment) {
        this.logger.debug("(Init) [Attachment] - file");
        this.logger.debug("(Waiting) [S3] - loading file ...");
        
        const base = this.config.get<string>("agente.endpoint");
        const bucket = this.config.get<any>("s3.bucket");
        const formData = new FormData();
        const proyecto = session.data.proyecto.nombre;

        const caso_folder = pqrCaso.origen.verbales == true ? 'verbales' 
          : pqrCaso.origen.oficina_virtual == true ? 'oficina_virtual' 
          : 'escritas';

        const rad_folder = pqrCaso.origen.rad_open || "unknow";

        const carpeta_pqr: Record<string, string> = {
          'Aire': path.join("Central_De_Escritos/Air-e/01_raw_data", caso_folder , rad_folder),
          'Afinia': path.join("Central_De_Escritos/Afinia/01_raw_data", caso_folder, rad_folder)
        };

        const file_ext = attachment.originalname.match(/\.[a-z]{3,}$/)?.at(0);
        const file_name = `${pqrCaso.origen.rad_open}_abjunto_${chat.tipo_anexo}_${this.timeStamp()}${file_ext}`;
        const file_path = `${carpeta_pqr[proyecto]}/${file_name}`;

        const command = new PutObjectCommand({
          Bucket: bucket,
          Key: file_path,
          Body: attachment.buffer,
          ContentType: attachment.mimetype,
          ContentDisposition: `attachment; filename="${file_name}"`
        });

        await this.s3.send(command);

        this.logger.debug("(OK) [S3] - file loaded");
        this.logger.debug("(Waiting) [chat] - inserting ...");

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, {
            rol: "user",
            nombre: chat.username,
            caso_id: chat.id,
            text: chat.message,
            archivo_nombre: this.normalize_text(attachment.originalname),
            archivo_url: file_path,
            archivo_type: attachment.mimetype,
            fecha: chat.timestamp
          });

          this.logger.debug("(OK) [Chat] - inserted");
        });

        this.logger.debug("(Waiting) [Modela IA] - request ...");

        formData.append("session_id", pqrCaso.agente_session_id);
        formData.append("file", attachment.buffer, this.normalize_text(attachment.originalname));
        formData.append("tipo_anexo", chat.tipo_anexo);
        formData.append("descripcion", chat.message);

        const obs = this.http.post<ChatAnexosDto>(`${base}/anexos`, formData, {
          headers: formData.getHeaders(),
          timeout: 5 * 60 * 1000,
          maxRedirects: 5
        });

        obs.subscribe({
          next: async (res) => {
            this.logger.debug("(OK) [Modelo IA] - responsed");

            await this.dts.transaction(async (manager) => {
              this.logger.debug("(Waiting) [Chat] - inserting ...");

              {
                const date = new Date();
                const dataModel = {
                  rol: "model",
                  nombre: "Agente",
                  caso_id: pqrCaso.id,
                  fecha: date.toISOString(),
                  text: res.data.warnings?.join("\n") || "Eh procesado tu anexo."
                }

                await manager.save(PqrChatEntity, dataModel);

                this.logger.debug("(OK) [Chat] - inserted");
              }

              this.logger.debug("(Waiting) [PqrCaso] - updating ...");

              {
                const clasificacion = [
                  `1. ${res.data.new_processing_data?.claim_category}\n`,
                  `2. ${res.data.new_processing_data?.claim_subcategory}\n`
                ].join("");

                const findByString = "Decision RDS (Tipología):"
                const desicion = res.data?.new_processing_data?.checklist
                  ?.find((item) => item.startsWith(findByString))
                  ?.replace(findByString, "")
                  ?.replace(/\[[A-Z]+\]$/, "")
                  ?.trim();

                await manager.update(PqrCasoEntity, { id: pqrCaso.id }, {
                  agente_pclaves: null,
                  agente_lectura: res.data.new_processing_data?.claim_summary || null,
                  agente_clasificacion: clasificacion,
                  agente_decision:  desicion || null,
                  agente_session_id: res.data?.session_id || null,
                  cliente_nombre: res.data.new_processing_data?.customer_name || null,
                  cliente_nic: res.data.new_processing_data?.nic?.toString() || null,
                  cliente_direccion: res.data.new_processing_data?.address || null,
                  cliente_correo: res.data.new_processing_data?.contact_email || null,
                  procesado: true,
                  procesando: false,
                  procesado_error: false
                });

                this.logger.debug("(OK) [PqrCaso] - updated");
              }

              this.logger.debug("(Waiting) [Checklist] - updating ...");

              {
                const passed_items = res.data.new_processing_data.checklist.filter((item) => /\[PASSED\]$/.test(item))
                  .map((item) => item.split(":").at(0));
    
                const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
                  .find({ where: { caso_id: pqrCaso.id } });
                
                for (const item of historico_checklist) {
                  if (passed_items.some(it => it && (new RegExp(it)).test(item.descripcion))) {
                    await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
                    this.logger.debug(`(OK) checklist - item: ${item.descripcion} -> actualizado`);
                  }
                }
              }
            });
      
            this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.data.id, rad_open: pqrCaso.origen.rad_open });
            this.logger.debug("(Finish) [Attachment] - file");
          },
          error: (err) => {
            this.logger.error("[Modelo IA] - request %s", err?.toString());

            this.gateway.server.emit("MODEL_CHAT_ERROR", { 
              id: session.data.id,
              rad_open: pqrCaso.origen.rad_open,
              message: err.response?.data["detail"] ||"Ocurrio un error en la comunicación con el modelo IA"
            });
          }
        });

        {
          this.logger.debug("(trigger) registro de anexos ...")
          this.dts.transaction(async (manager) => {
            switch (caso_folder) {
              case "escritas":
                await manager.save(PqrRegistrosEscritasS3, {
                  nombre_archivo: file_name,
                  tipo_archivo: attachment.mimetype,
                  tamano_archivo: attachment.size,
                  clave_s3: file_path,
                  empresa: session.data.proyecto.nombre,
                  tipo_contenido: "adjunto",
                  origen_carga: "user",
                  numero_reclamo_sgc: pqrCaso.origen.rad_open || ""
                });
                break;
              case "verbales":
                await manager.save(PqrRegistrosVerbalesS3, {
                  nombre_archivo: file_name,
                  tipo_archivo: attachment.mimetype,
                  tamano_archivo: attachment.size,
                  clave_s3: file_path,
                  empresa: session.data.proyecto.nombre,
                  tipo_contenido: "adjunto",
                  origen_carga: "user",
                  numero_reclamo_sgc: pqrCaso.origen.rad_open || ""
                });
                break;
              case "oficina_virtual":
                await manager.save(PqrRegistroOvS3Entity, {
                  nombre_archivo: file_name,
                  tipo_archivo: attachment.mimetype,
                  tamano_archivo: attachment.size,
                  clave_s3: file_path,
                  empresa: session.data.proyecto.nombre,
                  tipo_contenido: "adjunto",
                  origen_carga: "user",
                  numero_reclamo_sgc: pqrCaso.origen.rad_open || ""
                });
                break;
            }
          });
        }
      }
      else {
        if (pqrCaso.origen.verbales == true) {
          this.verbales.chat_verbales(session, chat, pqrCaso.agente_session_id || "", pqrCaso.origen.rad_open || "");
        }
        else if (pqrCaso.origen.oficina_virtual == true) {
          this.ovirtual.chat_ov(session, chat, pqrCaso.agente_session_id || "", pqrCaso.origen.rad_open || "");
        }
        else {
          this.escritos.chat_fisico(session, chat, pqrCaso.agente_session_id || "", pqrCaso.origen.rad_open || "");
        }
      }
    }
    catch (error) {
      if (error instanceof AxiosError) {
        throw new HttpException(error.message, error.status || HttpStatus.BAD_REQUEST, { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString());
    }
  }

  async download_xlsx(session: ISessionUsuario) {
    try {
      const data = await this.findAll(session);
      const stream = new PassThrough();

      this.excel.create({
        stream,
        sheets: [
          {
            name: "bandeja",
            table: {
              title: "BANDEJA DE ENTRADA",
              columns: [
                { name: "Radicado Open", width: 30 },
                { name: "Radicado Mercurio", width: 30 },
                { name: "Asunto", width: 30 },
                { name: "Tipología", width: 30 },
                { name: "NIC", width: 30 },
                { name: "Día habil", width: 30 },
                { name: "Fecha de Vencimiento", width: 30 },
                { name: "Fecha de Radicación", width: 30 },
                { name: "Resumen del caso", width: 90 },
                { name: "Desición", width: 90 },
                { name: "Estado agente", width: 30 }
              ],
              rows: data.map(item => [
                item.rad_open,
                item.rad_mercurio,
                item.asunto,
                item.tipo_pqr,
                item.nic,
                item.dias_habiles,
                item.fecha_vencimiento,
                item.fecha_radicacion,
                item.resumen_caso,
                item.desicion,
                item.estado_agente
              ])
            }
          }
        ]
      });

      return new StreamableFile(stream, {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        disposition: `attachment; filename="bandeja_reporte_${this.timeStamp()}.xlsx"`
      })
    }
    catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }

  async pqr_upload(session: ISessionUsuario, dto: string, file: Express.Multer.File) {
    try {
      this.logger.debug("(Init) [Pqr upload]");
      this.logger.debug("(Waiting) [Pqr] query ...");

      const data = JSON.parse(dto);
      const proyecto = session.data.proyecto.nombre;
      const bucket = this.config.get<any>("s3.bucket");

      const pqrCaso = await this.dts.getRepository(PqrCasoEntity).findOne({
        relations: { origen: true },
        where: { id: data.id, eliminado: false }
      });

      if (pqrCaso == null) {
        throw new InternalServerErrorException("No se encontró relación pqr");
      }

      this.logger.debug("(OK) [Pqr] query");
      this.logger.debug("(Waiting) [Estados] query ...");

      const estado = await this.get_pqr_estado();

      this.logger.debug("(OK) [Estados] query");

      const caso_folder = pqrCaso.origen.verbales == true ? 'verbales' 
        : pqrCaso.origen.oficina_virtual == true ? 'oficina_virtual' 
        : 'escritas';

      const rad_folder = pqrCaso.origen.rad_open || "unknow";

      const carpeta_pqr: Record<string, string> = {
        'Aire': path.join("Central_De_Escritos/Air-e/01_raw_data", caso_folder , rad_folder),
        'Afinia': path.join("Central_De_Escritos/Afinia/01_raw_data", caso_folder, rad_folder)
      };

      const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
      const file_name = `${pqrCaso.origen.rad_open}_${this.timeStamp()}${file_ext}`;
      const file_path = `${carpeta_pqr[proyecto]}/${file_name}`;

      this.logger.debug("(Waiting) [Bucket] file uploading ...");

      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: file_path,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: `attachment; filename="${file_name}"`
      });

      await this.s3.send(command);

      this.logger.debug("(OK) [Bucket] file uploaded");
      this.logger.debug("(Waiting) [Pqr] inserting ...");

      await this.dts.transaction(async (manager) => {
        const current_time = new Date();

        await manager.update(PqrCasoEntity, { id: data.id }, {
          pqr_cargada: true,
          pqr_archivo_nombre: this.normalize_text(file.originalname),
          pqr_archivo_ruta: file_path,
          pqr_archivo_tipo: file.mimetype,
          procesando: true,
          estado_id: estado['Pendiente Procesar']
        });

        this.logger.debug("(OK) [Pqr] inserted");
        this.logger.debug("(Waiting) [Historico] updating ...");

        await manager.update(PqrHistorialEntity, { 
          caso_id: data.id, 
          estado_id: estado["Pendiente Procesar"] 
        }, { marcado: true, fecha_marcado: current_time.toISOString() });

        this.logger.debug("(OK) [Historico] updated");
      });

      this.logger.debug("(Finish) [Pqr upload]");
      this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.data.id, rad_open: pqrCaso.origen.rad_open });
      this.escritos.process_fisico(session, file_path, file.originalname, pqrCaso.id, pqrCaso.origen.rad_open!, estado);

      {
        this.logger.debug("(trigger) registro de anexos ...")
        this.dts.transaction(async (manager) => {
          await manager.save(PqrRegistrosEscritasS3, {
            nombre_archivo: file_name,
            tipo_archivo: file.mimetype,
            tamano_archivo: file.size,
            clave_s3: file_path,
            empresa: session.data.proyecto.nombre,
            tipo_contenido: "adjunto",
            origen_carga: "user",
            numero_reclamo_sgc: pqrCaso.origen.rad_open || ""
          });
        });
      }
    }
    catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }

  async s3_download(file_path: string, res: Response) {
    try {
      const access = Buffer.from(decodeURIComponent(file_path), "base64").toString("utf8");

      const command = new GetObjectCommand({
        Bucket: this.config.get<string>("s3.bucket")!,
        Key: access
      });

      const { Body, ContentType, ContentDisposition } = await this.s3.send(command);

      if (!Body) {
        throw new InternalServerErrorException("No se encontró el archivo");
      }

      if (ContentType) {
        res.setHeader("Content-Type", ContentType);
      }

      if (ContentDisposition) {
        res.setHeader("Content-Disposition", ContentDisposition);
      }

      const buffer = await Body.transformToByteArray();
      res.send(buffer);
    }
    catch (error) {
      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }

  async word_download(file_path: string) {
    try {
      const access = Buffer.from(decodeURIComponent(file_path), "base64").toString("utf8");

      this.logger.debug("(OK) access - getter: %s", access);
      this.logger.debug("(Waiting) s3 - download file ...");

      const command = new GetObjectCommand({
        Bucket: this.config.get<string>("s3.bucket")!,
        Key: access
      });

      const { Body } = await this.s3.send(command);

      if (!Body) {
        throw new InternalServerErrorException("No se encontró el archivo");
      }

      this.logger.debug("(OK) s3 - download file");
      this.logger.debug("(Waiting) file - converting ...");

      const buffer = await Body.transformToByteArray();
      const uuid = randomUUID();

      const form = new FormData();
      form.append("file", Buffer.from(buffer), { filename: `${uuid}.pdf`, contentType: "application/pdf" });

      const pdf_convert_service = await lastValueFrom(
        this.http.post("http://localhost:3201/convert", form, { 
          headers: form.getHeaders(),
          responseType: "arraybuffer"
        })
      );

      this.logger.debug("(OK) file - converting");

      return new StreamableFile(Buffer.from(pdf_convert_service.data), {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        disposition: `attachment; filename="${access.split("/").at(-1)?.replace(".pdf", ".docx")}"`
      });
    }
    catch (error) {
      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }

  async download_zip(casos_ids: number[]) {
    try {
      this.logger.debug("[download_zip] - get casos");

      const casos = await this.dts.getRepository(PqrUnificadaEntity)
        .createQueryBuilder("pu")
        .innerJoinAndSelect("pu.registro_carta", "carta")
        .where(`pu.id in (${casos_ids.join(',')})`)
        .getMany();

      const stream_zip = new PassThrough()
      const archiver_zip = archiver("zip", { zlib: { level: 2 }});
      archiver_zip.pipe(stream_zip);

      for (const caso of casos) {
        this.logger.debug(`[download_zip] - caso: ${caso.rad_open} -- descarga`);

        caso?.registro_carta?.sort((a, b) => a.version_archivo - b.version_archivo);
        const ruta = caso.registro_carta?.at(-1)?.clave_s3 || null;
        if (ruta) {
          const command = new GetObjectCommand({
            Bucket: this.config.get<string>("s3.bucket"),
            Key: ruta
          });

          const { Body } = await this.s3.send(command);
          
          if (Body) {
            const buffer = await Body.transformToByteArray();
            const form = new FormData();
            const uuid = randomUUID();

            this.logger.debug(`[download_zip] - caso: ${caso.rad_open} -- conversión`);

            form.append("file", Buffer.from(buffer), { filename: `${uuid}.pdf`, contentType: "application/pdf" });

            const response_convert = await lastValueFrom(
              this.http.post("http://localhost:3201/convert", form, {
                headers: form.getHeaders(),
                responseType: "arraybuffer"
              })
            );

            archiver_zip.append(response_convert.data, { name: `${ruta.split("/").at(-1)?.replace(".pdf", ".docx")}` })
          }
        }
      }

      archiver_zip.finalize();

      return new StreamableFile(stream_zip, {
        type: "application/zip",
        disposition: `attachment; filename="archivo_${this.timeStamp()}.zip"`
      });
    }
    catch (error) {
      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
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

  private normalize_text(text:string) {
    return text
      .normalize("NFD")                 // separa letras y acentos
      .replace(/[\u0300-\u036f]/g, "")  // elimina los acentos
      .replace(/[^\w.\-]/g, "_")        // reemplaza lo que no sea letra, número, punto o guion
      .replace(/_+/g, "_")              // limpia repeticiones
      .trim()
  }

  private async get_pqr_estado() {
    const pqrEstadosEntity = this.dts.getRepository(PqrEstadoEntity);
    const pqrEstado = await pqrEstadosEntity.findBy({ eliminado: false });

    return pqrEstado.reduce<Record<string, number>>((acum, item) => {
      acum[item.descripcion] = item.id
      return acum;
    }, {});
  }
}
