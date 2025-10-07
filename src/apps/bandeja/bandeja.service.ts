import { HttpException, HttpStatus, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ExcelService } from "@service/excel-service";
import { IABandejaChat } from "./dto/ia-bandeja-dto";
import { ConfigService } from "@nestjs/config";
import { BandejaDto } from "./dto/bandeja.dto";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { DataSource } from "typeorm";
import { Response } from "express";
import FormData from "form-data";
import { PqrCasoEntity } from "./entity/bandeja.entity";
import { PqrEstados } from "./params/params";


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
      sql = `
        select * from (
          SELECT m_afinia_p.id, m_afinia_p.rad_open, m_afinia_p.rad_mercurio, m_afinia_p.asunto, m_afinia_p.tipo_pqr,
          m_afinia_p.nic, m_afinia_p.dias_habiles, m_afinia_p.fecha_vencimiento, m_afinia_p.fecha_radicacion,
          m_afinia_p.observaciones as "resumen_caso", m_afinia_p.nombre_reclamante,
          m_afinia_p.direccion_notificacion_1  as "direccion_fisica", m_afinia_p.email as "correo",
          'Pendiente pdf' as "estado_agente", 'mercurio_afinia_pendientes' as "tabla"
          FROM data_general.mercurio_afinia_pendientes m_afinia_p
          UNION
          SELECT m_afinia_v.id, m_afinia_v.rad_open, m_afinia_v.rad_mercurio, m_afinia_v.asunto, m_afinia_v.tipo_pqr,
          m_afinia_v.nic, m_afinia_v.dias_habiles, m_afinia_v.fecha_vencimiento, m_afinia_v.fecha_radicacion,
          m_afinia_v.descripcion as "resumen_caso",  m_afinia_v.nombre_reclamante,
          m_afinia_v.direccion_notificacion as "direccion_fisica", m_afinia_v.email as "correo",
          'Pendiente pdf' as "estado_agente", 'mercurio_afinia_verbales' as "tabla"
          FROM data_general.mercurio_afinia_verbales  m_afinia_v
        ) as bandeja
        order by bandeja.fecha_radicacion desc limit 100;
      `;
    }

    if (session.usuario.proyecto.nombre?.toLowerCase() == "aire") {
      sql = `
        select * from (
          select m_aire_p.id, m_aire_p.rad_open, m_aire_p.rad_mercurio, m_aire_p.asunto, m_aire_p.tipo_pqr,
          m_aire_p.nic, m_aire_p.dias_habiles, m_aire_p.fecha_vencimiento, m_aire_p.fecha_radicacion,
          m_aire_p.observaciones as "resumen_caso", m_aire_p.nombre_reclamante,
          m_aire_p.direccion_notificacion_1 as "direccion_fisica", m_aire_p.email as "correo",
          'Pendiente pdf' as "estado_agente", 'mercurio_aire_pendientes' as "tabla"
          from data_general.mercurio_aire_pendientes m_aire_p
        ) as bandeja
        order by bandeja.fecha_radicacion desc limit 100;
      `;
    }

    return this.dts.query<BandejaDto[]>(sql);
  }

  async agente_ia(dto: IABandejaChat[], session: any) {
    const api = this.config.get<string>("api.agente");
    const endpoint = `${api}/chat/text`;
    const message = dto.at(-1)?.parts.at(0)?.text || "";
    const request_data = {
      "message": message,
      "session_id": session.usuario.chat.session_id,
      "conversation_history": []
    };

    const response = await firstValueFrom(
      this.http.post(endpoint, request_data)
    );

    if (session.usuario.chat.session_id == "") {
      session.usuario.chat.session_id = response.data.session_id;
    }

    return {
      message: response.data?.response
    };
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
        .select([
          "pqr.id", "pqr.agente_lectura", "pqr.agente_pclaves", "pqr.agente_clasificacion",
          "pqr.agente_decision", "pqr.cliente_nombre", "pqr.cliente_nic", "pqr.cliente_direccion",
          "pqr.cliente_correo", "pqr.pqr_cargada", "pqr.pqr_url", "pqr.carta_proyectada",
          "pqr.carta_url", "estado.id", "estado.descripcion"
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

  async pqr_upload(file: Express.Multer.File, res: Response, session: any, dto: string) {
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
        <ol>
          <li>${generate.data?.processing_data?.classification_result?.claim_category}</li>
          <li>${generate.data?.processing_data?.classification_result?.claim_subcategory}</li>
        </ol>
      `,
      decision: `
        <p>${generate.data?.response}</p>
        <ul>
          <li>${generate.data?.processing_data?.decision_result?.decision}</li>
        </ul>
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

    res.status(HttpStatus.OK);
    res.send(agente);
  }
}
