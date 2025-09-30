import { BandejaDto } from "./dto/bandeja.dto";
import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

@Injectable()
export class BandejaService {
  constructor(private readonly dts: DataSource) { }

  async findAll(session: Record<string, any>) {
    return this.dts.query<BandejaDto[]>(`
      select * from (
        SELECT m_afinia_p.id, m_afinia_p.rad_open, m_afinia_p.rad_mercurio, m_afinia_p.asunto, m_afinia_p.tipo_pqr,
        m_afinia_p.nic, m_afinia_p.dias_habiles, m_afinia_p.fecha_vencimiento, m_afinia_p.fecha_radicacion,
        m_afinia_p.observaciones as "resumen_caso", 'Pendiente pdf' as "estado_agente", 'm_afinia_p' as "tabla",
        m_afinia_p.nombre_reclamante, m_afinia_p.direccion_notificacion_1  as "direccion_fisica",
        m_afinia_p.email as "correo"
        FROM data_general.mercurio_afinia_pendientes m_afinia_p
        UNION
        SELECT m_afinia_v.id, m_afinia_v.rad_open, m_afinia_v.rad_mercurio, m_afinia_v.asunto, m_afinia_v.tipo_pqr,
        m_afinia_v.nic, m_afinia_v.dias_habiles, m_afinia_v.fecha_vencimiento, m_afinia_v.fecha_radicacion,
        m_afinia_v.descripcion as "resumen_caso", 'Pendiente pdf' as "estado_agente", 'm_afinia_v' as "tabla",
        m_afinia_v.nombre_reclamante, m_afinia_v.direccion_notificacion as "direccion_fisica",
        m_afinia_v.email as "correo"
        FROM data_general.mercurio_afinia_verbales  m_afinia_v
        UNION
        select ov_afinia.id, ov_afinia.numero_radicado as "rad_open", 'N/A' as "rad_mercurio", ov_afinia.asunto,
        ov_afinia.tipo_solicitud as "tipo_pqr", ov_afinia.nic, null as "dias_habiles", null as "fecha_vencimiento",
        ov_afinia.fecha_radicacion, ov_afinia.observaciones as "resumen_caso", 'N/A' as "estado_agente",
        'ov_afinia' as "tabla", ov_afinia.nombre_solicitante as "nombre_reclamante", ov_afinia.direccion as "direccion_fisica",
        ov_afinia.email as "correo"
        from data_general.ov_afinia ov_afinia
      ) as bandeja
      order by bandeja.fecha_radicacion limit 50;
    `);
  }
}
