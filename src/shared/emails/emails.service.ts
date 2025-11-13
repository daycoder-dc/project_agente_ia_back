import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport } from "nodemailer";
import handlebars from "handlebars";
import path from "path";
import fs from "fs";

@Injectable()
export class EmailsService {
  constructor(private readonly configService: ConfigService) { }

  /**
   * ## Enviar correo electronico
   * - to: correo remitente
   * - cc: correos con copia, separados por comas o una lista (opcional),
   * - subject: asunto del correo
   * - template: nombre de la plantilla del correo
   * - text: texto del correo (opcional)
   * @param options
   * @returns
   */
  public async sendMail(options: EmaioOptions) {
    const transport = createTransport({
      host: this.configService.get<string>("smtp.host"),
      port: this.configService.get<number>("smtp.port"),
      secure: this.configService.get<boolean>("smtp.secure"),
      auth: {
        user: this.configService.get<string>("smtp.auth.user"),
        pass: this.configService.get<string>("smtp.auth.pass")
      }
    });

    try {
      await transport.verify();
    }
    catch (err) {
      console.error("Servicio de correo electronico inoperativo:", err?.toString());
      return;
    }

    const mailConfig  = {
      from: `"No reply" <${this.configService.get<string>("smtp.auth.user")}>`,
      to: options.to,
      cc: options?.cc,
      subject: options.subject,
      html: options?.html,
      text: options?.text
    }

    try {
      if (options.template) {
        const file_path = path.join(process.cwd(),"src/shared/emails/templates",`${options.template.name}.hbs`);
        if (fs.existsSync(file_path)) {
          const file_buffer = fs.readFileSync(file_path);
          const template = handlebars.compile(file_buffer.toString());

          mailConfig.html = template({ ...options.template.local });
        }
      }

      return await transport.sendMail(mailConfig);
    } catch (error) {
      console.error("Error al envíar el correo:", `
        from: ${this.configService.get<string>("smtp.auth.user")}
        to: ${options.to}
        cc: ${options?.cc}
        subject: ${options.subject}
      `);
    }
  }
}

export interface EmaioOptions {
  to: string;
  cc?:string | string[];
  subject: string;
  template?: {
    name: string;
    local?: Record<string, any>
  };
  html?: string;
  text?:string;
}
