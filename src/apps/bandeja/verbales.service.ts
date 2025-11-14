import { EventsGatewaySocket } from "@shared/events-gateway/events-gateway";
import { ProcessVerbalesDto } from "./params/process_verbales_dto";
import { ChatVerbalesDto } from "./params/chat_verbales_dto";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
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

  async processing_verbales(session: ISessionUsuario, rad_open: string, caso_id: number, estado: Record<string, number>) {
    const base = this.config.get<string>("agente.endpoint");

    this.logger.debug("(Init) [Verbales]");
    this.logger.debug("(Waiting) [Agente IA] - request ...");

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

          this.logger.debug("(OK) [Agente IA] - response.");

          await this.dts.transaction(async (manager) => {
            this.logger.debug("(Waiting) [Chat] - inserting ...");

            {
              await manager.save(PqrChatEntity, {
                rol: "model",
                nombre: "Agente",
                caso_id: caso_id,
                fecha: current_time.toISOString(),
                text: res.data?.welcome_message
              });
  
              this.logger.debug("(OK) [Chat] - inserted");
            }

            this.logger.debug("(Waiting) [Historial] - inserting ...");

            {
              await manager.update(PqrHistorialEntity, { 
                caso_id: caso_id, 
                estado_id: estado['Procesado - Clasificado'] 
              }, { marcado: true, fecha_marcado: current_time.toISOString() });
  
              this.logger.debug("(OK) [Historial] - inserted");
            }
            
            this.logger.debug("(Waiting) [Checklist] updating ...");

            {
              const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
                .map((item) => item.split(":").at(0)?.toLowerCase()?.trim());
  
              const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
                .find({ where: { caso_id: caso_id } });
  
              for (const item of historico_checklist) {
                if (passed_items.some(it => it && (new RegExp(`[${it}]+`, 'i')).test(item.descripcion))) {
                  await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
  
                  this.logger.debug(`(OK) [Checklist] - [${item.descripcion}] updated`);
                }
              }
            }

            this.logger.debug("(Waiting) [PQR] - updating ...");

            {
              const clasificacion = [
                `1. ${res.data.processing_data?.claim_category}\n`,
                `2. ${res.data.processing_data?.claim_subcategory}\n`
              ].join("");

              const findByString = "Decision RDS (Tipología):"
              const desicion = res.data.checklist
                ?.find((item) => item.startsWith(findByString))
                ?.replace(findByString, "")
                ?.replace(/\[[A-Z]+\]$/, "")
                ?.trim();

              await manager.update(PqrCasoEntity, { id: caso_id }, {
                agente_pclaves: res.data.processing_data?.keywords?.join(",") || null,
                agente_lectura: res.data.processing_data?.claim_summary || null,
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
                estado_id: estado['Procesado - Clasificado']
              });

              this.logger.debug("(OK) [PQR] - updated");
            }
          });

          this.logger.debug("(Finish) [Verbales]");

          this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.data.id, rad_open: rad_open });
        }
        else {
          await this.dts.transaction(async (manager) => {
            await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true });
          });

          this.gateway.server.emit("MODEL_PQR_ERROR", { id: session.data.id, rad_open: rad_open });

          this.logger.debug("(Fail) [Agente IA]");
        }
      },
      error: async (error) => {
        await this.dts.transaction(async (manager) => {
          await manager.update(PqrCasoEntity, { id: caso_id }, { procesado_error: true });
        });

        if (error instanceof AxiosError) {
          this.gateway.server.emit("MODEL_PQR_ERROR", { 
            id: session.id,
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

        this.logger.debug("(Fail) [Agente IA]");
      }
    });
  }

  async chat_verbales(session: ISessionUsuario, chat: ChatDto, modelo_session: string, rad_open: string) {
    const base = this.config.get<string>("agente.endpoint");

    this.logger.debug("(Init) [Chat verbales]");
    this.logger.debug("(Waiting) [Chat user] - inserting ...");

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

      this.logger.debug("(OK) [Chat user] - inserted");
    });

    this.logger.debug("(Waiting) [Modelo IA] - request ...");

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
        this.logger.debug("(OK) [Modelo IA] - response");
        this.logger.debug("(Waiting) [Chat model] - inserting ...");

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

        this.logger.debug("(OK) [Chat model] - inserted");
        this.logger.debug("(Finish) [Chat verbales");

        this.gateway.server.emit("CHAT_MODELO_COMPLETE", { id: session.data.id, rad_open: rad_open });
      },
      error: (error) => {
        if (error instanceof AxiosError) {
          this.gateway.server.emit("MODEL_PQR_ERROR", { 
            id: session.id,
            rad_open: rad_open,
            message: error.response?.data["detail"] ||"Ocurrio un error en la comunicación con el modelo IA"
          });
        }
        else {
          this.gateway.server.emit("MODEL_PQR_ERROR", { 
            id: session.id,
            rad_open: rad_open,
            message: "Ocurrio un error en la comunicación con el modelo IA"
          });
        }
      }
    });
  }
}
