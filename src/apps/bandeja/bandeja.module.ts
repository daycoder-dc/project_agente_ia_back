import { ArchivosAdjuntosEntity } from "./entity/data_general/archivos_adjuntos";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { BandejaController } from "./bandeja.controller";
import { ExcelService } from "@service/excel-service";
import { PqrEstadoEntity } from "./entity/pqr-estado";
import { BandejaService } from "./bandeja.service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    TypeOrmModule.forFeature([
      PqrEstadoEntity,
      PqrHistorialEntity,
      PqrChatEntity,
      PqrChecklistEntity,
      PqrCasoEntity,
      ArchivosAdjuntosEntity
    ])
  ],
  controllers: [
    BandejaController
  ],
  providers: [
    BandejaService ,
    ExcelService
  ],
  exports: [
    BandejaService
  ]
})
export class BandejaModule {}
