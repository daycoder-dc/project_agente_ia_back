import { EventsGatewaySocket } from "@shared/events-gateway/events-gateway";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { ISessionUsuario } from "@app/auth/auth.service";
import { Injectable, Logger } from "@nestjs/common";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { PqrChatEntity } from "./entity/pqr-chat";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { DataSource } from "typeorm";
import { AxiosError } from "axios";
import FormData from "form-data";

@Injectable()
export class EscritosServices {
  constructor(
    private readonly gateway: EventsGatewaySocket,
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly dts: DataSource,
  ) {}

  private readonly logger = new Logger(EscritosServices.name);

  async process_fisico(session: ISessionUsuario, file: Express.Multer.File, caso_id: number, estado: Record<string, number>) {
    const base = this.config.get<string>("agente.endpoint");

    this.logger.debug("(Init) Escritas.");
    this.logger.debug("(Waiting) [Agente IA] - request ...");

    const data = new FormData();
    data.append("pdf_file", file.buffer, file.originalname);
    data.append("session_id", "");

    const obs = this.http.post<any>(`${base}/process/fisico`, data, {
      headers: data.getHeaders(),
      timeout: 5 * 60 * 1000,
      maxRedirects: 5
    });

    obs.subscribe({
      next: async (res) => {
        if (res.data?.processing_data) {
          const current_time = new Date();

          this.logger.debug("(OK) [Agente IA] - response.");
          this.logger.debug("(Waiting) [PQR] - updating ...");

          const clasificacion = [
            `1. ${res.data.processing_data?.classification_result?.claim_category}\n`,
            `2. ${res.data.processing_data?.classification_result?.claim_subcategory}\n`
          ].join("");

          /** actualiza el caso pqr */
          await this.dts.transaction(async (manager) => {
            await manager.update(PqrCasoEntity, { id: caso_id }, {
              agente_pclaves: null,
              agente_lectura: res.data.processing_data?.claim_summary || null,
              agente_clasificacion: clasificacion,
              agente_decision: res.data.processing_data?.decision_justification || null,
              agente_session_id: res.data?.session_id || null,
              cliente_nombre: res.data.processing_data?.customer_name || null,
              cliente_nic: res.data.processing_data?.nic?.toString() || null,
              cliente_direccion: res.data.processing_data?.structured_output?.address || null,
              cliente_correo: res.data.processing_data?.contact_email || null,
              processed: true,
              estado_id: estado['Procesado - Clasificado']
            });

            this.logger.debug("(OK) [PQR] updated");
            this.logger.debug("(Waiting) [Chat] - insert [Agente IA response] ...");

            await manager.save(PqrChatEntity, {
              rol: "model",
              nombre: "Agente",
              caso_id: caso_id,
              fecha: current_time.toISOString(),
              text: res.data?.welcome_message
            });

            this.logger.debug("(OK) [Chat] - [Agente IA response] inserted");
            this.logger.debug("(Waiting) [Historial] insert status ...");

            await manager.update(PqrHistorialEntity, { 
              caso_id: caso_id, 
              estado_id: estado['Procesado - Clasificado'] 
            }, { marcado: true, fecha_marcado: current_time.toISOString() });

            this.logger.debug("(OK) [Historial] inserted");
            this.logger.debug("(Waiting) [Checklist] updating ...");

            const passed_items = res.data.checklist.filter((item) => /\[PASSED\]$/.test(item))
              .map((item) => item.split(":").at(0));

            const historico_checklist = await this.dts.getRepository(PqrChecklistEntity)
              .find({ where: { caso_id: caso_id } });
            
            for (const item of historico_checklist) {
              if (passed_items.some(it => it && (new RegExp(it)).test(item.descripcion))) {
                await manager.update(PqrChecklistEntity, { id: item.id }, { marcado: true, });
                this.logger.debug(`(OK) checklist - item: ${item.descripcion} -> actualizado`);
              }
            }
          });

          this.logger.debug("(Finish) [Escritas]");

          this.gateway.server.emit("MODEL_PQR_COMPLETED", { id: session.id });
        }
        else {
          this.logger.debug("(Fail) [Agente IA]");
        }
      },
      error: (error) => {
        this.gateway.server.emit("MODEL_PQR_ERROR", { id: session.id });
      }
    });
  }
}
