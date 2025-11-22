import { EventsGatewaySocket } from "@shared/events-gateway/events-gateway";
import { ProcessVerbalesDto } from "./params/process_verbales_dto";
import { ChatVerbalesDto } from "./params/chat_verbales_dto";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { PqrEstadoEnum } from "src/utils/pqr_estados_enum";
import { ISessionUsuario } from "@app/auth/auth.service";
import { Injectable, Logger } from "@nestjs/common";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { ChatDto } from "./params/chat_dto";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";

@Injectable()
export class VerbalesService {
  constructor (
    private readonly gateway: EventsGatewaySocket,
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly dts: DataSource
  ) {}

  private readonly logger = new Logger(VerbalesService.name);

  async processing_verbales(session: ISessionUsuario, rad_open: string, caso_id: number) {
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
        if (res.data?.processing_data) {
          const current_time = new Date();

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

            const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
              .map((item) => item.split(":").at(0)?.toLowerCase()?.trim());

            const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
              .find({ where: { caso_id: caso_id } });

            for (const item of historico_checklist) {
              if (passed_items.some(it => it && (new RegExp(`[${it}]+`, 'i')).test(item.descripcion))) {
                await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
              }
            }

            const findByString = "Decisión:";

            const clasificacion = [
              `1. ${res.data.processing_data?.claim_category}\n`,
              `2. ${res.data.processing_data?.claim_subcategory}\n`
            ].join("");

            const desicion = res.data.checklist
              ?.find((item) => item.startsWith(findByString))
              ?.replace(findByString, "")
              ?.replace(/\[[A-Z]+\]$/, "")
              ?.trim();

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
              estado_id: PqrEstadoEnum.PROCESADO_CLASIFICADO
            });
          });

          this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.data.id, rad_open: rad_open });
        }
        else {
          await this.dts.transaction(async (manager) => {
            await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true });
          });

          this.gateway.server.emit("MODEL_PQR_ERROR", { id: session.data.id, rad_open: rad_open });
        }
      },
      error: async (error) => {
        await this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true });
        });

        if (error instanceof AxiosError) {
          this.gateway.server.emit("MODEL_PQR_ERROR", { 
            id: session.data.id,
            rad_open: rad_open,
            message: error.response?.data["detail"] ||"Ocurrio un error en la comunicación con el modelo IA"
          });
        }
        else {
          this.gateway.server.emit("MODEL_PQR_ERROR", { 
            id: session.data.id, 
            rad_open: rad_open,
            message: "Ocurrio un error en la comunicación con el modelo IA"
          });
        }
      }
    });
  }

  async chat_verbales(session: ISessionUsuario, chat: ChatDto, modelo_session: string, rad_open: string) {
    const base = this.config.get<string>("agente.endpoint");

    await this.dts.transaction(async (manager) => {
      await manager.save(PqrChatEntity, {
        rol: "user",
        nombre: chat.username,
        caso_id: chat.id,
        text: chat.message,
        archivo_nombre: null,
        archivo_url: null,
        archivo_type: null,
        fecha: chat.timestamp
      });
    });

    const data = {
      "session_id": modelo_session,
      "message": chat.message
    }

    const obs = this.http.post<ChatVerbalesDto>(`${base}/chat/verbales`, data, {
      timeout: 5 * 60 * 1000,
      maxRedirects: 5
    });

    obs.subscribe({
      next: async (res) => {
        const current_time = new Date();

        await this.dts.transaction(async (manager) => {
          await manager.save(PqrChatEntity, {
            rol: "model",
            nombre: "Agente",
            caso_id: chat.id,
            fecha: current_time.toISOString(),
            text: res.data.response
          });
        });

        this.gateway.server.emit("CHAT_MODELO_COMPLETE", { id: session.data.id, rad_open: rad_open });
      },
      error: (error) => {
        this.gateway.server.emit("MODEL_CHAT_ERROR", { 
          id: session.data.id,
          rad_open: rad_open,
          message: error.response?.data["detail"] ||"Ocurrio un error en la comunicación con el modelo IA"
        });
      }
    });
  }
}
