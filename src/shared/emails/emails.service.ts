import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport } from "nodemailer";

@Injectable()
export class EmailsService {
  constructor(private readonly configService: ConfigService) { }

  private readonly transport = createTransport({
    service: "gmail",
    auth: {
      user: "cdairo2204@gmail.com",
      pass: "pgmniffmedozywaq"
    }
  });

  public async sendMail(options: EmaioOptions) {
    try {
      await this.transport.sendMail({
        from: "",
        to: "dcarrasquilla@ises.com.co",
        subject: "hola",
        text: "Hola, soy el correo de nodemailar",
        html: `
          <h4>Este correo fue enviado desde nodemailer</h1>
        `
      })

      return {
        message: "OK"
      }
    } catch (error) {
      throw new InternalServerErrorException("Error al envíar el correo", {
        cause: error
      });
    }
  }
}

export interface EmaioOptions {
  to: string;
  subject: string;
  text?: string;
  html: string;
}
