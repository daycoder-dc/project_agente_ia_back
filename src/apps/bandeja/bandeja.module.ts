import { AWSDynamoDbModule } from "@shared/aws-dynamo/aws-dynamo.module";
import { PqrUnificadaEntity } from "./entity/pqr_unificada";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { AWSS3Module } from "@shared/aws-s3/aws-s3.module";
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
    AWSDynamoDbModule,
    AWSS3Module,
    TypeOrmModule.forFeature([
      PqrEstadoEntity,
      PqrHistorialEntity,
      PqrChatEntity,
      PqrChecklistEntity,
      PqrUnificadaEntity,
      PqrCasoEntity,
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
