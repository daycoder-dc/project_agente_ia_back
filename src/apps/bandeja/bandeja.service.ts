import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ExcelService } from "@service/excel-service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { BandejaDto } from "./dto/bandeja.dto";
import { PqrEstados } from "./params/params";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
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

  async chat(session: any, dto: string, file?: Express.Multer.File, ) {
    try {
      const api = this.config.get<string>("api.agente");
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

  async pqr_info(id: number, table: string, session: any) {
    try {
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

      const pqr_caso = await exec_query();

      if (pqr_caso == null) {
        await this.dts.transaction(async (manager) => {
          await manager.save(PqrCasoEntity, {
            origen_id: id,
            origen_tabla: table,
            estado_id: PqrEstados.PENDIENTE_PDF_PQR
          });
        });

        return exec_query();
      }

      return pqr_caso;
    }
    catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException(error?.toString());
    }
  }

  async pqr_upload(session: any, dto: string, file: Express.Multer.File) {
    const pqrCasoEntity = this.dts.getRepository(PqrCasoEntity);
    const api = this.config.get<string>("api.agente");
    const endpoint = `${api}/chat`;
    const form = new FormData();
    const data = JSON.parse(dto);

    const pqrCaso = await pqrCasoEntity.findOne({
      where: { id: data.id, eliminado: false }
    });

    if (pqrCaso == null) {
      throw new InternalServerErrorException("No se encontró relación pqr");
    }

    form.append("message", "");
    form.append("session_id", session.usuario.chat.session_id);
    form.append("file", file.buffer, file.originalname);

    const generate = await firstValueFrom(
      this.http.post(endpoint, form, {
        headers: form.getHeaders()
      })
    );

    session.usuario.chat.session_id = generate.data.session_id;

    const agente = {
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
        cargado: true,
        resaltar: generate.data?.processing_data?.classification_metadata?.keywords_found
      }
    };

    await this.dts.transaction(async (manager) => {
      await manager.update(PqrCasoEntity, {
        id: data.id
      }, {
        agente_lectura: agente.lectura,
        agente_pclaves: agente.pqr.resaltar,
        agente_clasificacion: agente.clasificacion,
        agente_decision: agente.decision,
        cliente_nombre: agente.cliente.nombre,
        cliente_nic: agente.cliente.nic,
        cliente_direccion: agente.cliente.direccion,
        cliente_correo: agente.cliente.correo,
        pqr_cargada: true,
        estado_id: PqrEstados.PROCESADO
      });
    });

    return agente;
  }
}
