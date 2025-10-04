import { IABandejaChat } from "./dto/ia-bandeja-dto";
import { ConfigService } from "@nestjs/config";
import { BandejaDto } from "./dto/bandeja.dto";
import { Injectable } from "@nestjs/common";
import { GoogleGenAI } from "@google/genai";
import { DataSource } from "typeorm";

@Injectable()
export class BandejaService {
  constructor(
    private readonly dts: DataSource,
    private readonly configService: ConfigService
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
        order by bandeja.fecha_radicacion desc;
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
        order by bandeja.fecha_radicacion desc;
      `;
    }

    return this.dts.query<BandejaDto[]>(sql);
  }

  async agente_ia(dto: IABandejaChat[]) {
    const ai = new GoogleGenAI({
      apiKey: this.configService.get<string>("gemini.api_key")
    });

    const systemInstruction = `
      1. Eres un Agente de Soporte de Mesa de Ayuda (Help Desk) profesional y empático.
      2. Tu tarea principal es analizar el historial para clasificar la PQR y determinar la prioridad.
      3. El campo 'respuesta_agente' DEBE contener la respuesta **directa al cliente** para resolver la PQR o solicitar más información.
      4. El contenido de 'respuesta_agente' DEBE usar formato Markdown (negritas y listas) para mejor legibilidad.
      5. Debes responder estrictamente en formato JSON siguiendo el esquema proporcionado. No añadas texto adicional fuera del JSON.
    `;

    const analisisSchema = {
      type: "object",
      properties: {
        clasificacion: {
          type: "string",
          description: "Clasifica el mensaje en: 'Petición', 'Queja', 'Reclamo' o 'Sugerencia'.",
        },
        prioridad: {
          type: "string",
          description: "Establece la prioridad como: 'Alta', 'Media' o 'Baja'."
        },
        analisis_resumido: {
          type: "string",
          description: "Un resumen conciso del problema reportado."
        },
        respuesta_agente: {
          type: "string",
          description: "La respuesta directa y empática que el agente enviará al cliente para abordar o continuar con la PQR. Debe estar formateada en Markdown (negritas, listas) y enfocarse en la siguiente acción para el cliente."
        }
      },
      required: ["clasificacion", "prioridad", "analisis_resumido", "respuesta_agente"]
    }

    const llm = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: dto,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analisisSchema
      }
    });

    return llm.text;
  }
}
