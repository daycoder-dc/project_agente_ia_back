import {
  BadRequestException, HttpException, HttpStatus,
  Inject, Injectable, InternalServerErrorException
} from "@nestjs/common";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ProcessVerbalPqrResponse } from "./params/process-verbal-pqr-response";
import { AgenteProcessPqrResponse } from "./params/agente-process-pqr-response";
import { EventsGatewaySocket } from "@shared/events-gateway/events-gateway";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { DYNAMO_CLIENT } from "@shared/aws-dynamo/aws-dynamo.module";
import { BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { AgenteDPResponse } from "./params/agente-dp-response";
import { IChatPqrResponse } from "./params/chat-pqr-response";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { PqrUnificadaEntity } from "./entity/pqr_unificada";
import { ISessionUsuario } from "@app/auth/auth.service";
import { S3_CLIENT } from "@shared/aws-s3/aws-s3.module";
import { IChatResponse } from "./params/chat-response";
import { PqrEstadoEntity } from "./entity/pqr-estado";
import { ExcelService } from "@service/excel-service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";
import { Response } from "express";
import FormData from "form-data";
import { AgenteChatPqrQueryResponse } from "./params/agente-chat-pqr-query-response";

@Injectable()
export class BandejaService {
  constructor(
    private readonly dts: DataSource,
    private readonly config: ConfigService,
    private readonly excel: ExcelService,
    private readonly http: HttpService,
    private readonly gateway: EventsGatewaySocket,
    @Inject(S3_CLIENT) private readonly s3: S3Client,
    @Inject(DYNAMO_CLIENT) private readonly dnm: DynamoDBDocumentClient
  ) { }

  async findAll(): Promise<BandejaDto[]> {
    console.clear();
    console.log("⌛ Consultando bandeja de entrada ...");

    const pqrUnificadaRepo = this.dts.getRepository(PqrUnificadaEntity);
    const data = await pqrUnificadaRepo.createQueryBuilder("puni")
      .leftJoinAndSelect("puni.caso", "caso", "caso.eliminado = false")
      .leftJoinAndSelect("caso.estado", "estado")
      // .where("puni.oficina_virtual = false and puni.verbales = false")
      // .where("puni.oficina_virtual = true")
      // .andWhere("puni.verbales = true")
      .getMany();

    console.log("✅ Datos de la bandeja de entrada obtenidos");

    return data.map(item => ({
      id: item.id,
      tabla_origen: item.tabla_origen,
      rad_open: item.rad_open,
      rad_mercurio: item.rad_mercurio,
      asunto: item.asunto,
      tipo_pqr: item.tipo_pqr,
      nic: item.nic,
      dias_habiles: item.dia_habiles,
      fecha_vencimiento: item.fecha_vencimiento,
      fecha_radicacion: item.fecha_radicacion,
      resumen_caso: item.observacion,
      verbales: item.verbales,
      oficina_virtual: item.oficina_virtual,
      estado_agente: item.verbales == true || item.oficina_virtual == true ?
        item.caso?.estado?.descripcion || "Pendiente Procesar" :
        item.caso?.estado?.descripcion || "Pendiente pdf. PQR"
    }));
  }

  async fineOne(session: ISessionUsuario, id: number): Promise<BandejaPqrInfoDto> {
    try {
      const agente_endpoint = this.config.get<string>("agente.endpoint");
      const api_process_verbales_pqr = `${agente_endpoint}/chat/verbal-pqr/`;
      const api_process_pqr_pdf = `${agente_endpoint}/process-pqr-pdf`;
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
      const pqrOrigenEntity = this.dts.getRepository(PqrUnificadaEntity);

      console.clear();
      console.log("⌛ Consultando estados ...");

      const pqr_caso = await pqrCasoEntity.createQueryBuilder("pqr")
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

      const pqrEStado = await this.get_pqr_estado();

      console.log("✅ Estados obtendiso");
      console.log("⌛ Consultando pqr ...");

      if (pqr_caso == null) {
        console.log("❌ Pqr no encontrada");
        console.log("⌛ Consultando pqr origen ...");

        const pqrOrigen = await pqrOrigenEntity.createQueryBuilder("puni")
          .leftJoinAndSelect("puni.registros_ov", "registros_ov", "registros_ov.tipo_contenido = 'pdf'")
          .where("puni.id = :id", { id })
          .getOne();

        if (pqrOrigen == null) {
          throw new BadRequestException("No se pudo cargar la información de la pqr.");
        }

        console.log("✅ Origen del pqr obtenido");
        console.log("⌛ Registrando información del Pqr ...");

        await this.dts.transaction(async (manager) => {
          const is_ov = pqrOrigen.oficina_virtual == true;
          const is_vb = pqrOrigen.verbales == true;

          const caso = await manager.save(PqrCasoEntity, {
            pqr_cargada: is_ov,
            pqr_archivo_nombre: is_ov ? pqrOrigen.registros_ov?.nombre_archivo : null,
            pqr_archivo_ruta: is_ov ? pqrOrigen.registros_ov?.clave_s3 : null,
            pqr_archivo_tipo: is_ov ? 'application/pdf' : null,
            origen_id: id,
            estado_id: is_vb || is_ov ?
              pqrEStado['Pendiente Procesar'] :
              pqrEStado['Pendiente pdf. PQR']
          });

          console.log("⌛ Registrando el historico de estado de la pqr ...");

          switch (caso.estado_id) {
            case pqrEStado["Pendiente pdf. PQR"]:
              await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEStado['Pendiente Procesar'] });
              break;
            case pqrEStado["Pendiente Procesar"]:
              await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEStado['Pendiente Procesar'], marcado: true });
              break;
          }

          await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEStado['Procesado - Clasificado'] });
          await manager.save(PqrHistorialEntity, { caso_id: caso.id, estado_id: pqrEStado['Carta Proyectada'] });
        });

        console.log("✅ Pqr registrado");
        console.log("✅ Historico de estados registrado");
        console.log("⌛ Consultando nuevamente el pqr registrado ...");

        return this.fineOne(session, id);
      }

      console.log("✅ Información del pqr obtenido");

      /** Cargue temporal de la carta proyectada */
      if (pqr_caso.estado_id == pqrEStado["Procesado - Clasificado"]) {
        console.log("⌛ Actualizando estado con carta proyectada ...");

        await this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: pqr_caso.id }, {
            estado_id: pqrEStado["Carta Proyectada"],
            carta_url: pqr_caso.origen.registro_carta?.clave_s3 || null
          });

          console.log("⌛ Actualizando historico de estado ...");

          await manager.update(PqrHistorialEntity, { caso_id: pqr_caso.id, estado_id: pqrEStado["Carta Proyectada"] }, { marcado: true });

          console.log("✅ Historico actualizado");
        });

        console.log("✅ Pqr - con carta proyectada");

        return this.fineOne(session, id);
      }

      /** Validación para los casos de verbales y oficina virtual */
      if (pqr_caso.processed == false) {
        if (pqr_caso.origen.verbales == true) {
          if (pqr_caso.origen.rad_open) {
            console.log("✅ Caso - Verbales");
            console.log("⌛ Agente IA - Consultando verbales ...");

            const formData = {
              "rad_open": pqr_caso.origen.rad_open,
              "session_id": ""
            }

            const obs = this.http.post<ProcessVerbalPqrResponse>(api_process_verbales_pqr, formData, {
              timeout: 5 * 60 * 1000,
              maxRedirects: 5
            });

            obs.subscribe({
              next: async (res) => {
                console.log("✅ Agente IA - consulta obtenida");
                console.log("⌛ Cargando datos del modelo ...");

                if (res.data.processing_data) {
                  console.log("✅ Agente IA - PQR encontrado");
                  console.log("⌛ Actualizando PQR ...");

                  const clasificacion = [
                    `1. ${res.data.processing_data.classification_result?.claim_category}\n`,
                    `2. ${res.data.processing_data.classification_result?.claim_subcategory}\n`
                  ].join("");

                  await this.dts.transaction(async (manager) => {
                    await manager.update(PqrCasoEntity, { id: pqr_caso?.id }, {
                      agente_lectura: res.data.processing_data.claim_summary || null,
                      agente_decision: res.data.processing_data.decision_justification || null,
                      agente_clasificacion: clasificacion,
                      cliente_nombre: res.data.processing_data.customer_name || null,
                      cliente_nic: res.data.processing_data.nic?.toString() || null,
                      cliente_direccion: res.data.processing_data.address || null,
                      cliente_correo: res.data.processing_data.contact_email || null,
                      processed: true,
                      estado_id: pqrEStado['Procesado - Clasificado']
                    });

                    console.log("✅ Caso actualizado");
                    console.log("⌛ Actualizando el historico de estado de la pqr ...");

                    await manager.update(PqrHistorialEntity, { caso_id: pqr_caso?.id, estado_id: pqrEStado['Procesado - Clasificado'] }, { marcado: true });

                    console.log("✅ Historico actualizado");
                  });

                  console.log("Todo OK ✅");

                  session.chat.session_id = res.data.session_id;
                  this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.id });

                }
                else {
                  console.log("❌ Agente IA - PQR no encontrada");
                }
              },
              error: (error) => {
                if (error instanceof AxiosError) {
                  if (error.status == HttpStatus.GATEWAY_TIMEOUT) {
                    this.gateway.server.emit("MODEL_PQR_TIMEOUT", { id: session.id });
                  }
                }
              }
            });
          }
        }
        else {
          if (pqr_caso.origen.oficina_virtual == true) {
            if (pqr_caso.pqr_cargada) {

              console.log("⌛ Descargando archivo pqr ...");

              const command = new GetObjectCommand({
                Bucket: this.config.get<string>("s3.bucket")!,
                Key: pqr_caso.pqr_archivo_ruta!
              });

              const formData = new FormData();
              const { Body } = await this.s3.send(command);
              const archivo = await Body?.transformToByteArray();
              console.log("✅ Pqr descargado");

              if (archivo) {
                formData.append("company", "");
                formData.append("file", Buffer.from(archivo), pqr_caso.pqr_archivo_nombre!);

                console.log("⌛ Agente IA - Consultando OV ...");

                const obs = this.http.post<AgenteProcessPqrResponse>(api_process_pqr_pdf, formData, {
                  headers: formData.getHeaders(),
                  timeout: 5 * 60 * 1000,
                  maxRedirects: 5,
                });

                obs.subscribe({
                  next: async (res) => {
                    console.log("✅ Agente IA - consulta obtenida");
                    console.log("⌛ Actualizando PQR ...");

                    const clasificacion = [
                      `1. ${res.data.output.classification_result?.claim_category}\n`,
                      `2. ${res.data.output.classification_result?.claim_subcategory}\n`
                    ].join("");

                    await this.dts.transaction(async (manager) => {
                      await manager.update(PqrCasoEntity, { id: pqr_caso?.id }, {
                        agente_lectura: res.data.output.claim_summary || null,
                        agente_pclaves: res.data.output.classification_result.metadata.keywords_found.join(',') || null,
                        agente_decision: res.data.output.decision_justification || null,
                        agente_clasificacion: clasificacion,
                        cliente_nombre: res.data.output.customer_name || null,
                        cliente_nic: res.data.output.nic?.toString() || null,
                        cliente_direccion: null,
                        cliente_correo: res.data.output.contact_email || null,
                        processed: true,
                        estado_id: pqrEStado['Procesado - Clasificado']
                      });

                      console.log("✅ Caso actualizado");
                      console.log("⌛ Actualizando el historico de estado de la pqr ...");

                      await manager.update(PqrHistorialEntity, { caso_id: pqr_caso?.id, estado_id: pqrEStado['Procesado - Clasificado'] }, { marcado: true });

                      console.log("✅ Historico actualizado");
                    });

                    console.log("Todo OK ✅");
                    this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.id });
                  }
                });
              }
            }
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

  async chat(session: ISessionUsuario, dto: string, file?: Express.Multer.File,) {
    try {
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
      const api = this.config.get<string>("agente.endpoint");
      const chat_text_endpoint = `${api}/chat/text/`;
      const chat_pqr_query = `${api}/chat/pqr-query/`;
      const chat_endpoint = `${api}/chat/`;
      const requestData = JSON.parse(dto);
      const proyecto = session.proyecto.nombre;

      console.log("⌛ Consultando pqr ...");

      const pqrCaso = await pqrCasoEntity.findOne({
        relations: { origen: true },
        where: { id: requestData.id, eliminado: false }
      });

      if (pqrCaso == null) {
        throw new BadRequestException("No se encontró caso relacionado.");
      }

      console.log("Pqr encontrada ✅");

      /** Inserta el mensaje del user */
      const dataUser: Record<string, any> = {
        rol: "user",
        nombre: requestData.username,
        caso_id: requestData.id,
        text: requestData.message,
        archivo_nombre: null,
        archivo_url: null,
        archivo_type: null,
        fecha: requestData.timestamp
      }

      if (file) {
        console.log("⌛ Subiendo archivo del USER al bucket ...");

        /** Carga el archivo al bucket */
        const carpeta_pqr: Record<string, string> = {
          'Aire': `Central_De_Escritos/Air-e/01_raw_data/mercurio/${pqrCaso.origen.rad_open}/adjuntos`,
          'Afinia': `Central_De_Escritos/Afinia/01_raw_data/mercurio/${pqrCaso.origen.rad_open}/adjuntos`
        };

        const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
        const file_id = `${pqrCaso.origen.rad_open}_${this.timeStamp()}`
        const file_path = `${carpeta_pqr[proyecto]}/${file_id}${file_ext}`;

        const command = new PutObjectCommand({
          Bucket: this.config.get<string>("s3.bucket")!,
          Key: file_path,
          Body: file.buffer,
          ContentType: file.mimetype,
          ContentDisposition: `attachment; filename="${file.originalname}"`
        });

        await this.s3.send(command);

        console.log("Archivo del USER sibido al bucket ✅");

        dataUser.archivo_nombre = file.originalname;
        dataUser.archivo_url = file_path;
        dataUser.archivo_type = file.mimetype;
      }

      console.log("⌛ Registrando mensaje del USER ...");

      await this.dts.transaction(async (manager) => {
        await manager.save(PqrChatEntity, dataUser);
      });

      console.log("Mensaje del USER registrado ✅");

      if (file) {
        console.log("⌛ Consultando al modelo IA - Archivo ...");

        const formData = new FormData();
        formData.append("message", requestData.message);
        formData.append("session_id", session.chat.session_id);
        formData.append("file", file.buffer, file.originalname);

        const response = await firstValueFrom(
          this.http.post(chat_endpoint, formData, {
            headers: formData.getHeaders()
          })
        );

        console.log("Modelo IA respondio exitosamente ✅");

        if (session.chat.session_id == "") {
          session.chat.session_id = response.data.session_id;
        }

        console.log("⌛ Registrando la respuesta del modelo IA ...");

        /** Inserta el mensaje del modelo IA */
        const date = new Date();
        const dataModel = {
          rol: "model",
          nombre: "Agente",
          caso_id: requestData.id,
          fecha: date.toISOString(),
          text: chat_response(response)
        }

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, dataModel);
        });

        console.log("Respuesta del modelo IA registrada ✅");

        return {
          message: dataModel.text,
          timestamp: dataModel.fecha
        };
      }

      if (pqrCaso.origen.verbales == true || pqrCaso.origen.oficina_virtual == true) {
        console.log("✅ Modo verbales o OV");
        console.log("⌛ Consultando al modelo IA ...");

        const request_data = {
          "session_id": session.chat?.session_id ?? "",
          "rad_open": pqrCaso.origen.rad_open,
          "query": requestData.message
        };

        console.log("Request chat info:", request_data);

        const response = await firstValueFrom(
          this.http.post<AgenteChatPqrQueryResponse>(chat_pqr_query, request_data)
        );

        console.log("✅ Modelo IA responde exitosamente");

        if (session.chat.session_id == "") {
          session.chat.session_id = response.data.session_id;
        }

        console.log(response.data);

        /** Inserta el mensaje del modelo IA */
        const date = new Date();
        const dataModel = {
          rol: "model",
          nombre: "Agente",
          caso_id: requestData.id,
          fecha: date.toISOString(),
          text: response.data?.response
        }

        console.log("⌛ Registrando respuesta del modelo IA ...");

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, dataModel);
        });

        console.log("Respuesta del modelo IA registrada ✅");
        
        return {
          message: dataModel.text,
          timestamp: dataModel.fecha
        }
      }

      console.log("⌛ Consultando al modelo IA ...");

      const request_data = {
        "message": requestData.message,
        "session_id": session.chat.session_id,
        "conversation_history": []
      };

      const response = await firstValueFrom(
        this.http.post(chat_text_endpoint, request_data)
      );

      console.log("✅ Modelo IA responde exitosamente");

      if (session.chat.session_id == "") {
        session.chat.session_id = response.data.session_id;
      }

      console.log("⌛ Registrando respuesta del modelo IA ...");

      /** Inserta el mensaje del modelo IA */
      const date = new Date();
      const dataModel = {
        rol: "model",
        nombre: "Agente",
        caso_id: requestData.id,
        fecha: date.toISOString(),
        text: response.data?.response
      }

      await this.dts.transaction(async (manager) => {
        await manager.save(PqrChatEntity, dataModel);
      });

      console.log("Respuesta del modelo IA registrada ✅");

      return {
        message: dataModel.text,
        timestamp: dataModel.fecha
      };
    }
    catch (error) {
      if (error instanceof AxiosError) {
        throw new HttpException(error.message, error.status || HttpStatus.BAD_REQUEST, { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString());
    }
  }

  async download_report(res: Response) {
    try {
      const data = await this.findAll();

      const report = await this.excel.create({
        name: "bandeja-reporte",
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
                { name: "Resumen del caso", width: 30 },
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
                item.estado_agente
              ])
            }
          }
        ]
      });

      res.setHeader("Content-Type", report.mimeType);
      res.setHeader("Content-Disposition", `attachment; filename=${report.name}`);
      res.send(report.buffer);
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
      const agente_api = `${this.config.get<string>("agente.endpoint")}/chat/`;
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
      const historialEntity = this.dts.getRepository(PqrHistorialEntity);
      const form = new FormData();
      const data = JSON.parse(dto);
      const proyecto = session.proyecto.nombre;

      console.log("⌛ Consultando caso PQR ...");

      const pqrCaso = await pqrCasoEntity.findOne({
        relations: { origen: true },
        where: { id: data.id, eliminado: false }
      });

      if (pqrCaso == null) {
        throw new InternalServerErrorException("No se encontró relación pqr");
      }

      console.log("Pqr encontrado ✅");
      console.log("⌛ Obteniendo estados ...");

      const pqrEStado = await this.get_pqr_estado();

      console.log("Estados obtenidos ✅");

      const carpeta_pqr: Record<string, string> = {
        'Aire': `Central_De_Escritos/Air-e/01_raw_data/mercurio/${pqrCaso.origen.rad_open}/documentos_principales`,
        'Afinia': `Central_De_Escritos/Afinia/01_raw_data/mercurio/${pqrCaso.origen.rad_open}/documentos_principales`
      };

      console.log("⌛ Cargando archivo PQR a S3 ...");

      form.append("message", "");
      form.append("session_id", session.chat.session_id);
      form.append("file", file.buffer, file.originalname);

      const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
      const file_id = `${pqrCaso.origen.rad_open}_${this.timeStamp()}`
      const file_path = `${carpeta_pqr[proyecto]}/${file_id}${file_ext}`;

      const agente_response: Partial<IChatPqrResponse> = {
        estado_id: pqrEStado["Pendiente Procesar"],
        pqr: {
          cargada: true,
          path: file_path,
          resaltar: []
        },
        historial: [],
        checklist: []
      };

      /** Cargue de archivo a S3 */
      const command = new PutObjectCommand({
        Bucket: this.config.get<string>("s3.bucket")!,
        Key: file_path,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: `attachment; filename="${file.originalname}"`
      });

      await this.s3.send(command);

      console.log("Archivo PQR cargado ✅");
      console.log("⌛ Actualizado el caso PQR ...");

      /** Registra el caso pqr */
      await this.dts.transaction(async (manager) => {
        await manager.update(PqrCasoEntity, { id: data.id }, {
          pqr_cargada: true,
          pqr_archivo_nombre: file.originalname,
          pqr_archivo_ruta: file_path,
          pqr_archivo_tipo: file.mimetype,
          estado_id: pqrEStado['Pendiente Procesar']
        });
      });

      console.log("Caso PQR actualizado ✅");
      console.log("⌛ Actualizadon estados historico ...");

      /** Actualiza el historico de estados */
      await this.dts.transaction(async (manager) => {
        const fecha = new Date();

        //** actualiza estados */
        await manager.update(PqrHistorialEntity,
          { caso_id: data.id, estado_id: pqrEStado["Pendiente Procesar"] },
          { marcado: true, fecha_marcado: fecha.toISOString() }
        );
      });

      console.log("Historico de estado actualizado ✅");
      console.log("⌛ Consultando nuevo historico de estados ...");

      const nuevos_estados = await historialEntity.find({
        relations: { estado: true },
        where: { caso_id: data.id }
      });

      console.log("Nuevo historico obtenido ✅");
      console.log("⌛ Generando nuevo historial ...");

      agente_response.historial = nuevos_estados.map(item => ({
        id: item.id,
        estado_id: item.estado.id,
        estado: item.estado.descripcion,
        fecha_marcado: item.fecha_marcado,
        marcado: item.marcado
      })),

        console.log("Historico generado ✅");
      console.log("⌛ Registrando checklist ...");

      await this.dts.transaction(async (manager) => {
        const items = [
          "Nombre del reclamante", "NIC", "Correo electrónico", "Dirección fisíca",
          "Ortografía", "Sintaxis", "Texo legal"
        ];

        for (const descripcion of items) {
          const check = await manager.save(PqrChecklistEntity, { caso_id: data.id, descripcion });
          agente_response.checklist?.push({
            id: check.id,
            descripcion: check.descripcion,
            marcado: check.marcado
          });
        }
      });

      console.log("Checklist registrado ✅");
      console.log("Todo OK ✅");

      const obs = this.http.post<IChatResponse>(agente_api, form, {
        headers: form.getHeaders(),
        timeout: 5 * 60 * 1000,
        maxRedirects: 5
      });

      console.log("⌛ Consultado al Modelo IA ...");

      obs.subscribe({
        next: async (generate) => {
          console.log("Modelo respodio exitosamente! ✅");

          /** registra la sesion del modelo */
          session.chat.session_id = generate.data.session_id;

          console.log("⌛ Actualizado el caso PQR ...");

          const clasificacion = [
            `1. ${generate.data?.processing_data?.classification_result?.claim_category}\n`,
            `2. ${generate.data?.processing_data?.classification_result?.claim_subcategory}\n`
          ].join("");

          const decision = [
            `${generate.data?.response}\n`,
            `- ${generate.data?.processing_data?.decision_result?.decision}\n`
          ].join("");

          /** Registra el caso pqr */
          await this.dts.transaction(async (manager) => {
            await manager.update(PqrCasoEntity, { id: data.id }, {
              agente_lectura: generate.data?.processing_data?.claim_summary,
              agente_pclaves: generate.data?.processing_data?.classification_metadata?.keywords_found.join(","),
              agente_clasificacion: clasificacion,
              agente_decision: decision,
              cliente_nombre: generate.data?.processing_data?.extraction_data?.nombre_usuario,
              cliente_nic: generate.data?.processing_data?.extraction_data?.nic,
              cliente_direccion: generate.data?.processing_data?.extraction_data?.direccion,
              cliente_correo: generate.data?.processing_data?.extraction_data?.email,
              estado_id: pqrEStado['Procesado - Clasificado']
            });
          });

          console.log("Caso PQR actualizado ✅");
          console.log("⌛ Actualizadon estados historico ...");

          /** Actualiza el historico de estados */
          await this.dts.transaction(async (manager) => {
            const fecha = new Date();

            await manager.update(PqrHistorialEntity,
              { caso_id: data.id, estado_id: pqrEStado["Procesado - Clasificado"] },
              { marcado: true, fecha_marcado: fecha.toISOString() }
            );
          });

          console.log("Historico de estado actualizado ✅");
          console.log("Todo OK ✅");
          this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.id });
        },
        error: (error) => {
          if (error instanceof AxiosError) {
            if (error.status == HttpStatus.GATEWAY_TIMEOUT) {
              this.gateway.server.emit("MODEL_PQR_TIMEOUT", { id: session.id });
            }
          }
        }
      });

      return agente_response;
    }
    catch (error) {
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

      if (ContentType) {
        res.setHeader("Content-Type", ContentType);
      }

      if (ContentDisposition) {
        res.setHeader("Content-Disposition", ContentDisposition);
      }

      if (!Body) {
        throw new InternalServerErrorException("No se encontró el archivo");
      }

      const buffer = await Body.transformToByteArray();
      res.send(buffer);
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

  private async get_pqr_estado() {
    const pqrEstadosEntity = this.dts.getRepository(PqrEstadoEntity);
    const pqrEstado = await pqrEstadosEntity.findBy({ eliminado: false });

    return pqrEstado.reduce<Record<string, number>>((acum, item) => {
      acum[item.descripcion] = item.id
      return acum;
    }, {});
  }

  private async scan_agente_clasificacion_semantica(rad_open: string) {
    const command = new ScanCommand({
      TableName: "Agente_clasificaciones_semantica",
      FilterExpression: "rad_open = :r",
      ExpressionAttributeValues: {
        ':r': rad_open
      },
      ProjectionExpression: "payload, estado",
    });

    const result = await this.dnm.send(command);
    return result.Items;
  }

  private async scan_agente_documentos_procesados(rad_open: string) {
    const command = new ScanCommand({
      TableName: "Agente_documentos_procesados",
      ProjectionExpression: "payload, estado, rad_open"
    });

    const result = await this.dnm.send(command);
    return result.Items as AgenteDPResponse[];
  }
}

const chat_response = (response: any) => {
  return `
**Lectura:**  
${response.data?.processing_data?.claim_summary}
  
---
  
**Clasificación:**  
1. ${response.data?.processing_data?.classification_result?.claim_category}
2. ${response.data?.processing_data?.classification_result?.claim_subcategory}
  
---
  
**Decisión:**  
${response.data?.response}
- ${response.data?.processing_data?.decision_result?.decision}`
}
