import { Module } from "@nestjs/common";
import { Request, Response } from "express";
import { LoggerModule } from "nestjs-pino";

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        name: "HLA",
        transport: {
          target: "pino-pretty",
          options: {
            colorie: true,
            translateTime: "yyyy-mm-dd HH:MM:ss.l",
            singleLine: true
          }
        },
        serializers: {
          req(req: Request) {
            return `${req.method} - ${req.url}`
          },
          res(res: Response) {
            return `status - ${res.statusCode}`
          }
        }
      }
    })
  ],
  exports: [
    LoggerModule
  ]
})
export class PinoConfig {}
