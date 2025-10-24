import { Request, Response } from "express";
import { LoggerModule } from "nestjs-pino";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        name: "HLA",
        level: process.env.SERVER_ENV != "pro" ? "debug" : "silent",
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
