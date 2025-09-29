import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class BandejaService {
  constructor(private readonly dts: DataSource) { }

  async findAll() {
    await (new Promise((res,rej) => {
      setTimeout(() => {
        res(true);
      }, 3000);
    }));

    return [
      {
        id: 1,
        radicado_open: "OPN-2025-0001",
        radicado_mercurio: "MRC-894512",
        asunto: "Petición",
        tipologia: "Revisión de facturación",
        nic: "10293847",
        dia_habil: 3,
        fecha_vencimiento: "2025-10-05",
        fecha_radicacion: "2025-09-22",
        resumen_caso: "El usuario solicita revisión de cobro por consumo elevado en el último mes.",
        estado_agente: "Pendiente pdf. PQR"
      },
      {
        id: 2,
        radicado_open: "OPN-2025-0002",
        radicado_mercurio: "MRC-894513",
        asunto: "Queja",
        tipologia: "Mala atención en oficina",
        nic: "20394857",
        dia_habil: 5,
        fecha_vencimiento: "2025-10-07",
        fecha_radicacion: "2025-09-20",
        resumen_caso: "El usuario reporta trato inadecuado por parte de un asesor en oficina.",
        estado_agente: "Clasificado"
      },
      {
        id: 3,
        radicado_open: "OPN-2025-0003",
        radicado_mercurio: "MRC-894514",
        asunto: "Reclamo",
        tipologia: "Interrupciones del servicio",
        nic: "30495867",
        dia_habil: 7,
        fecha_vencimiento: "2025-10-10",
        fecha_radicacion: "2025-09-18",
        resumen_caso: "El usuario indica cortes de energía constantes en su sector.",
        estado_agente: "Pendiente información"
      },
      {
        id: 4,
        radicado_open: "OPN-2025-0004",
        radicado_mercurio: "MRC-894515",
        asunto: "Petición",
        tipologia: "Cambio de medidor",
        nic: "40596877",
        dia_habil: 10,
        fecha_vencimiento: "2025-10-14",
        fecha_radicacion: "2025-09-15",
        resumen_caso: "El usuario solicita reemplazo del medidor por fallas en el registro.",
        estado_agente: "Procesado"
      },
      {
        id: 5,
        radicado_open: "OPN-2025-0005",
        radicado_mercurio: "MRC-894516",
        asunto: "Reclamo",
        tipologia: "Cobro por reconexión",
        nic: "50697887",
        dia_habil: 12,
        fecha_vencimiento: "2025-10-17",
        fecha_radicacion: "2025-09-12",
        resumen_caso: "El usuario considera injusto el cobro por reconexión tras pago oportuno.",
        estado_agente: "Carta Proyectada"
      }
    ];
  }
}
