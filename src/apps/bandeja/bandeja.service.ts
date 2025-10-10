import { BadRequestException, HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ArchivosAdjuntosEntity } from "./entity/data_general/archivos_adjuntos";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ExcelService } from "@service/excel-service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { PqrEstados } from "./params/params";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { randomUUID } from "crypto";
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

  async findAll(session: Record<string, any>) {
    let sql = "";

    if (session.usuario.proyecto.nombre?.toLowerCase() == "afinia") {
      sql = `select * from hla_adm.tabla_afinia() limit 1000;`;
    }

    if (session.usuario.proyecto.nombre?.toLowerCase() == "aire") {
      sql = `select * from hla_adm.tabla_aire() limit 1000;`;
    }

    return this.dts.query<BandejaDto[]>(sql);
  }

  async fineOne(id: number, table: string, session: any): Promise<BandejaPqrInfoDto> {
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

      if (archivoAdjunto == null) {
        throw new BadRequestException("No se encontró el archivo solicitado");
      }

      return  {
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
        pqr_url: archivoAdjunto.ruta_archivo,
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

  async chat(session: any, dto: string, file?: Express.Multer.File, ) {
    try {
      const api = this.config.get<string>("agente.endpoint");
      const endpoint = `${api}/chat/text`;
      const requestData = JSON.parse(dto);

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
        dataUser.archivo_nombre = file.originalname;
        dataUser.archivo_url = "#";
        dataUser.archivo_type = file.mimetype;
      }

      await this.dts.transaction(async (manager) => {
        await manager.save(PqrChatEntity, dataUser);
      });

      const request_data = {
        "message": requestData.message,
        "session_id": session.usuario.chat.session_id,
        "conversation_history": []
      };

      // const response = await firstValueFrom(
      //   this.http.post(endpoint, request_data)
      // );

      // if (session.usuario.chat.session_id == "") {
      //   session.usuario.chat.session_id = response.data.session_id;
      // }

      /** Inserta el mensaje del modelo IA */
      const date = new Date();
      const dataModel = {
        rol: "model",
        nombre: "Agente",
        caso_id: requestData.id,
        fecha: date.toISOString(),
        text: `**Hola**, soy tu agente virtual.\n--\nEs un gusto ayudarte.` //message: response.data?.response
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
      throw new InternalServerErrorException(error?.toString());
    }
  }

  async download_report(res: Response, session: any) {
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

  async pqr_upload(session: any, dto: string, file: Express.Multer.File) {
    try {
      const agente_api =`${this.config.get<string>("agente.endpoint")}/chat`;
      const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
      const form = new FormData();
      const data = JSON.parse(dto);

      const pqrCaso = await pqrCasoEntity.findOne({ where: { id: data.id, eliminado: false }});

      if (pqrCaso == null) {
        throw new InternalServerErrorException("No se encontró relación pqr");
      }

      form.append("message", "");
      form.append("session_id", session.usuario.chat.session_id);
      form.append("file", file.buffer, file.originalname);

      const file_ext = file.originalname.match(/\.[a-z]{3,}$/)?.at(0);
      const file_id = randomUUID();
      const file_path = `Central_De_Escritos/Air-e/01_raw_data/mercurio/pqr/${file_id}${file_ext}`;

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

      const generate = generateFakeResponse(file.originalname);
      // const generate = await firstValueFrom(
      //   this.http.post(agente_api, form, {
      //     headers: form.getHeaders()
      //   })
      // );

      session.usuario.chat.session_id = generate.data.session_id;

      const agente_response = {
        lectura: generate.data?.processing_data?.claim_summary,
        clasificacion: `
          1. ${generate.data?.processing_data?.classification_result?.claim_category}
          2. ${generate.data?.processing_data?.classification_result?.claim_subcategory}
        `,
        decision: `
          ${generate.data?.response}
          - ${generate.data?.processing_data?.decision_result?.decision}
        `,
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
          agente_pclaves: agente_response.pqr.resaltar.join(","),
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

  async s3_download(session: any, file_path: string, res: Response) {
    try {
      const access = Buffer.from(decodeURIComponent(file_path), "base64").toString("utf8");

      console.log(access);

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

      console.log("Archivo: ", Body);

      if (!Body) {
        throw new InternalServerErrorException("No se encontró el archivo");
      }

      res.send(Body.transformToByteArray());
    }
    catch (error) {
      throw new InternalServerErrorException(error?.toString(), { cause: error });
    }
  }
}

/** generateFakeResponse **/
export function generateFakeResponse(fileName?: string) {
  // Datos base (pueden rotar según el archivo o aleatoriamente)
  const ejemplos = [
    {
      resumen:
        'El usuario solicita cambio de titularidad del servicio y entrega documentos complementarios.',
      categoria: 'Petición',
      subcategoria: 'Cambio de titularidad (ME)',
      decision:
        'Resolver por mercados especiales y verificar consistencia del NIC.',
      nombre: 'Janeth Rivera Martínez',
      correo: 'j2404rivera@gmail.com',
      direccion: 'Cra 20 #15-47',
      nic: '7799767',
      keywords: ['Cambio de titularidad', 'NIC', 'Documentos', 'Apoderado'],
      respuesta:
        'La solicitud fue identificada como un cambio de titularidad y será validada por el área correspondiente.',
    },
    {
      resumen:
        'El cliente solicita revisión de facturación por cobros no reconocidos en el periodo anterior.',
      categoria: 'Reclamo',
      subcategoria: 'Facturación',
      decision: 'Escalar al área de facturación y suspender cobro temporalmente.',
      nombre: 'Carlos Gómez Patiño',
      correo: 'cgomez@correo.com',
      direccion: 'Av. Siempre Viva #45-10',
      nic: '5544332',
      keywords: ['Cobro', 'Factura', 'Revisión', 'Periodo anterior'],
      respuesta:
        'El caso fue clasificado como reclamo de facturación. Se notificará al usuario en 5 días hábiles.',
    },
    {
      resumen:
        'El usuario solicita reconexión del servicio tras pago reciente reportado en oficina.',
      categoria: 'Petición',
      subcategoria: 'Reconexion de servicio',
      decision: 'Verificar comprobante de pago y programar reconexión inmediata.',
      nombre: 'Luisa Cárdenas Torres',
      correo: 'lct@correo.com',
      direccion: 'Calle 12 #6-22',
      nic: '8822100',
      keywords: ['Reconexion', 'Pago', 'Servicio suspendido'],
      respuesta:
        'El sistema detectó una solicitud de reconexión. Se gestionará con prioridad alta.',
    },
  ];

  // Selecciona uno aleatorio o según nombre de archivo
  const base = ejemplos[
    fileName ? fileName.length % ejemplos.length : Math.floor(Math.random() * ejemplos.length)
  ];

  return {
    data: {
      session_id: 'fake-session-' + Date.now(),
      processing_data: {
        claim_summary: base.resumen,
        classification_result: {
          claim_category: base.categoria,
          claim_subcategory: base.subcategoria,
        },
        decision_result: {
          decision: base.decision,
        },
        extraction_data: {
          nombre_usuario: base.nombre,
          email: base.correo,
          direccion: base.direccion,
          nic: base.nic,
        },
        classification_metadata: {
          keywords_found: base.keywords,
        },
      },
      response: base.respuesta,
    },
  };
}
