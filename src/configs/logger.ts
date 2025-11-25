import { Request, Response } from "express";
import { LoggerModule } from "nestjs-pino";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        autoLogging: process.env.SERVER_ENV == "dev",
        name: "HLA",
        transport: {
          target: "pino-pretty",
          options: {
            colorize: process.env.SERVER_ENV == "dev",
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
 