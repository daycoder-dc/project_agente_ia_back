import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ArchivosAdjuntosEntity } from "./entity/data_general/archivos_adjuntos";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { ISessionUsuario } from "@app/auth/auth.service";
import { ExcelService } from "@service/excel-service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { PqrEstados } from "./params/params";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";
import { Response } from "express";
import FormData from "form-data";

@Injectable()
export class BandejaService {
  constructor(
    private readonly dts: DataSource,
    private readonly config: ConfigService,
    private readonly excel: ExcelService,
    private readonly http: HttpService
  ) { }

  async findAll(session: ISessionUsuario) {
    let sql = "";

    if (session.proyecto.nombre?.toLowerCase() == "afinia") {
      sql = `select * from hla_adm.tabla_afinia();`;
    }

    if (session.proyecto.nombre?.toLowerCase() == "aire") {
      sql = `select * from hla_adm.tabla_aire();`;
    }

    return this.dts.query<BandejaDto[]>(sql);
  }

  async fineOne(id: number, table: string, rad_open: string, session: ISessionUsuario): Promise<BandejaPqrInfoDto> {
    try {
      const archivoAdjuntoEntity = this.dts.getRepository(ArchivosAdjuntosEntity);
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);

      const exec_query = () => pqrCasoEntity.createQueryBuilder("pqr")
        .leftJoinAndSelect("pqr.estado", "estado", "estado.eliminado = false")
        .leftJoinAndSelect("pqr.historial", "historial", "historial.eliminado = false")
        .leftJoinAndSelect("pqr.chat", "chat", "chat.eliminado = false")
        .select([
          "pqr.id", "pqr.agente_lectura", "pqr.agente_pclaves", "pqr.agente_clasificacion",
          "pqr.agente_decision", "pqr.cliente_nombre", "pqr.cliente_nic", "pqr.cliente_direccion",
          "pqr.cliente_correo", "pqr.pqr_cargada", "pqr.carta_url", "estado.id", "estado.descripcion",
          "historial.id", "historial.estado", "historial.marcado", "historial.fecha_marcado",
          "chat.id", "chat.rol", "chat.text", "chat.archivo_nombre", "chat.archivo_url",
          "chat.archivo_type", "chat.nombre", "chat.fecha"
        ])
        .where("pqr.eliminado = false")
        .andWhere("pqr.origen_id = :id and pqr.origen_tabla = :table", { id, table })
        .getOne();

      let pqr_caso = await exec_query();

      if (pqr_caso == null) {
        await this.dts.transaction(async (manager) => {
          await manager.save(PqrCasoEntity, {
            origen_id: id,
            origen_tabla: table,
            origen_rad_open: rad_open,
            estado_id: PqrEstados.PENDIENTE_PDF_PQR
          });
        });

        pqr_caso = await exec_query();
      }

      if (pqr_caso == null) {
        throw new BadRequestException("No se pudo cargar la información de la pqr.");
      }

      const archivoAdjunto = await archivoAdjuntoEntity.findOne({
        where: { tabla_origen: pqr_caso.origen_tabla, registro_id: pqr_caso.origen_id }
      });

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
        pqr_url: archivoAdjunto?.ruta_archivo || null,
        estado: {
          id: pqr_caso.estado.id,
          descripcion: pqr_caso.estado.descripcion
        },
        historial: pqr_caso.historial.map(item => ({
          id: item.id,
          estado: item.estado,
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

      const pqrCaso = await pqrCasoEntity.findOne({ where: { id: requestData.id, eliminado: false } });

      if (pqrCaso == null) {
        throw new BadRequestException("No se encontró caso relacionado.");
      }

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
        /** Carga el archivo al bucket */
        const carpeta_pqr: Record<string, string> = {
          'Aire': `Central_De_Escritos/Air-e/01_raw_data/mercurio/${pqrCaso.origen_rad_open}/adjuntos`,
          'Afinia': `Central_De_Escritos/Afinia/01_raw_data/mercurio/${pqrCaso.origen_rad_open}/adjuntos`
        };

        const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
        const file_id = `${pqrCaso.origen_rad_open}_${this.timeStamp()}`
        const file_path = `${carpeta_pqr[proyecto]}/${file_id}${file_ext}`;

        const s3 = new S3Client({
          region: this.config.get<string>("s3.region")!,
          credentials: {
            accessKeyId: this.config.get<string>("s3.key")!,
            secretAccessKey: this.config.get<string>("s3.secret")!
          }
        });

        const command = new PutObjectCommand({
          Bucket: this.config.get<string>("s3.bucket")!,
          Key: file_path,
          Body: file.buffer,
          ContentType: file.mimetype,
          ContentDisposition: `attachment; filename="${file.originalname}"`
        });

        await s3.send(command);

        dataUser.archivo_nombre = file.originalname;
        dataUser.archivo_url = file_path;
        dataUser.archivo_type = file.mimetype;
      }

      await this.dts.transaction(async (manager) => {
        await manager.save(PqrChatEntity, dataUser);
      });

      if (file) {
        const formData = new FormData();
        formData.append("message", requestData.message);
        formData.append("session_id", session.chat.session_id);
        formData.append("file", file.buffer, file.originalname);

        const response = await firstValueFrom(
          this.http.post(chat_endpoint, formData, {
            headers: formData.getHeaders()
          })
        );

        if (session.chat.session_id == "") {
          session.chat.session_id = response.data.session_id;
        }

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

        return {
          message: dataModel.text,
          timestamp: dataModel.fecha
        };
      }

      const request_data = {
        "message": requestData.message,
        "session_id": session.chat.session_id,
        "conversation_history": []
      };

      const response = await firstValueFrom(
        this.http.post(chat_text_endpoint, request_data)
      );

      if (session.chat.session_id == "") {
        session.chat.session_id = response.data.session_id;
      }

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

  async download_report(res: Response, session: ISessionUsuario) {
    try {
      const data = await this.findAll(session);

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
      const form = new FormData();
      const data = JSON.parse(dto);
      const proyecto = session.proyecto.nombre;

      const pqrCaso = await pqrCasoEntity.findOne({ where: { id: data.id, eliminado: false } });

      if (pqrCaso == null) {
        throw new InternalServerErrorException("No se encontró relación pqr");
      }

      const carpeta_pqr: Record<string, string> = {
        'Aire': `Central_De_Escritos/Air-e/01_raw_data/mercurio/${pqrCaso.origen_rad_open}/documentos_principales`,
        'Afinia': `Central_De_Escritos/Afinia/01_raw_data/mercurio/${pqrCaso.origen_rad_open}/documentos_principales`
      };

      form.append("message", "");
      form.append("session_id", session.chat.session_id);
      form.append("file", file.buffer, file.originalname);

      const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
      const file_id = `${pqrCaso.origen_rad_open}_${this.timeStamp()}`
      const file_path = `${carpeta_pqr[proyecto]}/${file_id}${file_ext}`;

      /** Cargue de archivo a S3 */
      const s3 = new S3Client({
        region: this.config.get<string>("s3.region")!,
        credentials: {
          accessKeyId: this.config.get<string>("s3.key")!,
          secretAccessKey: this.config.get<string>("s3.secret")!
        }
      });

      const command = new PutObjectCommand({
        Bucket: this.config.get<string>("s3.bucket")!,
        Key: file_path,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentDisposition: `attachment; filename="${file.originalname}"`
      });

      await s3.send(command);

      const generate = await firstValueFrom(
        this.http.post(agente_api, form, {
          headers: form.getHeaders()
        })
      );

      session.chat.session_id = generate.data.session_id;

      const agente_response = {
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
        }
      };

      await this.dts.transaction(async (manager) => {
        await manager.update(PqrCasoEntity, {
          id: data.id
        }, {
          agente_lectura: agente_response.lectura,
          agente_pclaves: agente_response.pqr.resaltar?.join(","),
          agente_clasificacion: agente_response.clasificacion,
          agente_decision: agente_response.decision,
          cliente_nombre: agente_response.cliente.nombre,
          cliente_nic: agente_response.cliente.nic,
          cliente_direccion: agente_response.cliente.direccion,
          cliente_correo: agente_response.cliente.correo,
          pqr_cargada: true,
          estado_id: PqrEstados.CLASIFICADO
        });
      });

      await this.dts.transaction(async (manager) => {
        await manager.save(ArchivosAdjuntosEntity, {
          tabla_origen: pqrCaso.origen_tabla,
          registro_id: pqrCaso.origen_id,
          nombre_archivo: file.originalname,
          ruta_archivo: file_path
        });
      });

      return agente_response;
    }
    catch (error) {
      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }

  async s3_download(session: ISessionUsuario, file_path: string, res: Response) {
    try {
      const access = Buffer.from(decodeURIComponent(file_path), "base64").toString("utf8");

      const s3 = new S3Client({
        region: this.config.get<string>("s3.region"),
        credentials: {
          accessKeyId: this.config.get<string>("s3.key")!,
          secretAccessKey: this.config.get<string>("s3.secret")!
        }
      });

      const command = new GetObjectCommand({
        Bucket: this.config.get<string>("s3.bucket")!,
        Key: access
      });

      const { Body, ContentType, ContentDisposition } = await s3.send(command);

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
