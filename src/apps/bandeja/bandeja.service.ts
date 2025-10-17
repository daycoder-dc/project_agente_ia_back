import { BadRequestException, HttpException, HttpStatus, 
  Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { IChatPqrResponse } from "./params/chat-pqr-response";
import { PqrHistorialEntity } from "./entity/pqr-historial";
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
import { Logger } from "nestjs-pino";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";
import { Response } from "express";
import FormData from "form-data";
import { PqrUnificadaEntity } from "./entity/pqr_unificada";

@Injectable()
export class BandejaService {
  constructor(
    private readonly dts: DataSource,
    private readonly config: ConfigService,
    private readonly excel: ExcelService,
    private readonly http: HttpService,
    @Inject(S3_CLIENT) private readonly s3: S3Client
  ) { }

  async findAll(): Promise<BandejaDto[]> {
    const pqrUnificadaRepo = this.dts.getRepository(PqrUnificadaEntity);
    // const pqrEstados = await this.get_pqr_estado()
    const data = await pqrUnificadaRepo.createQueryBuilder("puni")
      .leftJoinAndSelect("puni.caso", "caso", "caso.eliminado = false")
      .leftJoinAndSelect("caso.estado", "estado")
      .getMany()
  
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
      estado_agente: item.caso?.estado.descripcion || "Pendiente pdf. PQR"
    }));
  }

  async fineOne(id: number): Promise<BandejaPqrInfoDto> {
    try {
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
  
      const exec_query = () => pqrCasoEntity.createQueryBuilder("pqr")
        .leftJoinAndSelect("pqr.estado", "estado")
        .leftJoinAndSelect("pqr.historial", "historial", "historial.eliminado = false")
        .leftJoinAndSelect("historial.estado", "estado_h")
        .leftJoinAndSelect("pqr.chat", "chat", "chat.eliminado = false")
        .where("pqr.eliminado = false")
        .andWhere("pqr.origen_id = :id", { id })
        .getOne();

      let pqr_caso = await exec_query();
      
      if (pqr_caso == null) {
        const pqrEStado = await this.get_pqr_estado();

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrCasoEntity, {
            origen_id: id,
            estado_id: pqrEStado['Pendiente pdf. PQR']
          });
        });

        pqr_caso = await exec_query();
      }

      if (pqr_caso == null) {
        throw new BadRequestException("No se pudo cargar la información de la pqr.");
      }

      return {
        id: pqr_caso.id,
        agente_lectura: pqr_caso.agente_lectura,
        agente_pclaves: pqr_caso.agente_pclaves?.split(",") || null,
        agente_clasificacion: pqr_caso.agente_clasificacion,
        agente_decision: pqr_caso.agente_decision,
        cliente_nombre: pqr_caso.cliente_nombre,
        cliente_nic: pqr_caso.cliente_nic,
        cliente_direccion: pqr_caso.cliente_direccion,
        cliente_correo: pqr_caso.cliente_correo,
        pqr_cargada: pqr_caso.pqr_cargada,
        carta_url: pqr_caso.carta_url,
        pqr_url: "",//archivoAdjunto?.ruta_archivo || null,
        estado: {
          id: pqr_caso.estado.id,
          descripcion: pqr_caso.estado.descripcion
        },
        historial: pqr_caso.historial.map(item => ({
          id: item.id,
          estado_id: item.estado.id,
          estado: item.estado.descripcion,
          marcado: item.marcado,
          fecha_marcado: item.fecha_marcado
        })),
        chat: pqr_caso.chat.map(item => ({
          id: item.id,
          rol: item.rol,
          nombre: item.nombre,
          text: item.text,
          archivo_nombre: item.archivo_nombre,
          archivo_url: item.archivo_url,
          archivo_type: item.archivo_type,
          fecha: item.fecha,
        }))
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
      const chat_endpoint = `${api}/chat/`;
      const requestData = JSON.parse(dto);
      const proyecto = session.proyecto.nombre;

      console.log("⌛ Consultando pqr ...");

      const pqrCaso = await pqrCasoEntity.findOne({ where: { id: requestData.id, eliminado: false } });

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

      console.log("⌛ Consultando al modelo IA ...");

      const request_data = {
        "message": requestData.message,
        "session_id": session.chat.session_id,
        "conversation_history": []
      };

      const response = await firstValueFrom(
        this.http.post(chat_text_endpoint, request_data)
      );

      console.log("Modelo IA responde exitosamente ✅");;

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
      console.log("⌛ Consultado al Modelo IA ...");

      const generate = await firstValueFrom(
        this.http.post<IChatResponse>(agente_api, form, {
          headers: form.getHeaders()
        })
      );

      console.log("Modelo respodio exitosamente! ✅");

      session.chat.session_id = generate.data.session_id;

      const agente_response: IChatPqrResponse = {
        lectura: generate.data?.processing_data?.claim_summary,
        clasificacion: [
          `1. ${generate.data?.processing_data?.classification_result?.claim_category}\n`,
          `2. ${generate.data?.processing_data?.classification_result?.claim_subcategory}\n`
        ].join(""),
        decision: [
          `${generate.data?.response}\n`,
          `- ${generate.data?.processing_data?.decision_result?.decision}\n`
        ].join(""),
        cliente: {
          nombre: generate.data?.processing_data?.extraction_data?.nombre_usuario,
          correo: generate.data?.processing_data?.extraction_data?.email,
          direccion: generate.data?.processing_data?.extraction_data?.direccion,
          nic: generate.data?.processing_data?.extraction_data?.nic
        },
        pqr: {
          cargada: true,
          path: file_path,
          resaltar: generate.data?.processing_data?.classification_metadata?.keywords_found
        },
        historial: []
      };

      console.log("⌛ Actualizado el caso PQR ...");

      /** Registra el caso pqr */
      await this.dts.transaction(async (manager) => {
        await manager.update(PqrCasoEntity, { id: data.id }, {
          agente_lectura: agente_response.lectura,
          agente_pclaves: agente_response.pqr.resaltar?.join(","),
          agente_clasificacion: agente_response.clasificacion,
          agente_decision: agente_response.decision,
          cliente_nombre: agente_response.cliente.nombre,
          cliente_nic: agente_response.cliente.nic.toString(),
          cliente_direccion: agente_response.cliente.direccion,
          cliente_correo: agente_response.cliente.correo,
          pqr_cargada: true,
          pqr_archivo_nombre: file.originalname,
          pqr_archivo_ruta: file_path,
          pqr_archivo_tipo: file.mimetype,
          estado_id: pqrEStado['Procesado - Clasificado']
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

        await manager.update(PqrHistorialEntity, 
          { caso_id: data.id, estado_id: pqrEStado["Procesado - Clasificado"] },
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
      }));

      console.log("Historico generado ✅");
      console.log("Todo OK ✅")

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
}

const chat_response = (response:any) => {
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
