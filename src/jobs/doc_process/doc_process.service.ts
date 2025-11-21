import { PqrCasoEntity } from "@app/bandeja/entity/pqr-caso";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { CookieJar } from "tough-cookie";
import { Cron } from "@nestjs/schedule";
import { DataSource } from "typeorm";


@Injectable()
export class DocProcessService {
  constructor (
    private readonly dts: DataSource,
    private readonly config: ConfigService,
    private readonly http: HttpService
  ) {
    this.init();
  }

  private readonly logger = new Logger(DocProcessService.name);
  private jar = new CookieJar();

  async init() {
    const base = this.config.get<any>("mercurio.base");
    const user = this.config.get<any>("mercurio.user");
    const pass = this.config.get<any>("mercurio.pass");

    const form = new URLSearchParams();
    form.append("usuario", user);
    form.append("contrasena", pass);
    form.append("navegador", "mf");
    form.append("helperContrasena", "");

    const obs = this.http.post(`${base}/mercurio/servlet/ValidaLogon`, form, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });

    obs.subscribe({
      next: async (res) => {
        const setCookieHeaders = res.headers["set-cookie"];

        if (setCookieHeaders) {
          for (const cookieString of setCookieHeaders) {
            await this.jar.setCookie(cookieString, "https://example.com/");
            this.logger.log(`cookie: ${cookieString}`);
          }

          const cookies = await this.jar.getCookies("https://example.com/");
          // const session = cookies.map(cookie => `${cookie.key}=${cookie.value}`).join('; ');

          this.logger.log('✅ Login exitoso. Cookies guardada en CookieJar. 👍');
          this.logger.log(`cookie: ${cookies}`);
        }
      },
      error: (err) => {
        this.logger.error(err);
      }
    })
  }


  @Cron("0 * * * * *", { timeZone: "America/Bogota", disabled: false})
  async casos_escritos() {
    this.logger.log("✅ Worker it's working!");

    const base = this.config.get<any>("mercurio.base");
    const session = await this.jar.getCookieString(`${base}/`);

    console.log(session);

    this.logger.log("✅ Session verify")
    this.logger.log("⌛ Query - casos escritos ...");

    // const items = [
    //   "Nombre del reclamante", "NIC", "Correo electrónico",
    //   "Dirección fisíca", "Ortografía", "Sintaxis", "Texo legal"
    // ];

    // const data = await this.dts.query<any[]>(`
    //   select pu.id, pu.rad_open, pu.oficina_virtual, pu.verbales, rov.nombre_archivo,
    //   rov.clave_s3, pu.fecha_radicacion, pu.rad_mercurio
    //   from data_general.pqr_unificada pu
    //   left join data_general.registros_ov_s3 rov on rov.numero_reclamo_sgc = pu.rad_open
    //   where not exists (select 1 from hla_adm.pqr_caso pc where pc.origen_id = pu.id)
    //   and (pu.verbales = false or pu.oficina_virtual = false)
    //   and pu.tabla_origen in ('mercurio_afinia_pendientes', 'mercurio_afinia_verbales')
    //   and pu.asunto in ('TMP', 'RECLAMO', 'RECLAMO PQRS VERBALES')
    //   and pu.tipo_pqr in (
    //     'Inconformidad con el consumo o producción facturado',
    //     'Cobros por conexión, reconexión, reinstalación'
    //   )
    //   order by pu.fecha_radicacion desc limit 1;
    // `);

    // for (const item of data) {
    //   this.logger.log(`[info] rad mercurio: ${item.rad_mercurio} -- pendiente procesar`);

    //   const url = this.mercurio_url_builder("600001142310", item.rad_mercurio, 'R', 'D', '', '0');

    //   this.logger.log(`[info] url download - ${url}`);

    //   // await this.dts.transaction(async (manager) => {
    //   //   /** registro del caso pqr */
    //   //   const caso = await manager.save(PqrCasoEntity, {
    //   //     pqr_cargada: false,
    //   //     pqr_archivo_nombre: is_ov ? item?.nombre_archivo : null,
    //   //     pqr_archivo_ruta: is_ov ? item?.clave_s3 : null,
    //   //     pqr_archivo_tipo: is_ov ? 'application/pdf' : null,
    //   //     origen_id: item.id,
    //   //     procesando: true,
    //   //     estado_id: PENDIENTE_PROCESAR
    //   //   });
    //   // });
    // }
  }

  private mercurio_url_builder(id_doc:string, id_doc_empresa:string, tip_doc:string, fuente:string, cod_indice:string, fech_firma:string) {
    const base = this.config.get<string>("mercurio.base");
    const now = new Date();

    if (fuente == 'P') {
      if (fech_firma == '0') {
        const url = new URL("mercurio/servlet/TransaccionCarta", base);
        url.searchParams.append("operacion", "PRELIMINARMODIFICARDOC");
        url.searchParams.append("iddocumento", id_doc);
        url.searchParams.append("tipdocumento", tip_doc);
        url.searchParams.append("now", now.toString());

        return url.toString();
      }
    }
    else if (fuente == 'F') {
      if (fech_firma == '0') {
        // `?=14&=${cod_indice}&=${id_doc}&=${tip_doc}&now=${now.toString()}`

        const url = new URL("mercurio/IndiceServlet", base);
        url.searchParams.append("operacion", "14");
        url.searchParams.append("codIndice", cod_indice);
        url.searchParams.append("idDocumento", id_doc);
        url.searchParams.append("tipoDocumento", tip_doc);
        url.searchParams.append("now", now.toString());

        return url.toString();
      }
    }

    const url = new URL("mercurio/servlet/TraerImagen", base);
    url.searchParams.append("documento", id_doc);
    url.searchParams.append("tipoDocumento", tip_doc);
    url.searchParams.append("idDocEmpresa", id_doc_empresa);
    url.searchParams.append("now", now.toString());
    url.searchParams.append("fuente", fuente);
    url.searchParams.append("imagenConsulta", 'S')

    return url.toString()
  }
}
