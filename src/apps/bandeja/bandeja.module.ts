import { EventsGatewayModule } from "@shared/events-gateway/events-gateway.module";
import { PqrRegistrosResponseS3Entity } from "./entity/pqr_registros_response_s3";
import { AWSDynamoDbModule } from "@shared/aws-dynamo/aws-dynamo.module";
import { PqrRegistroOvS3Entity } from "./entity/pqr_registros_ov_s3";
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
      PqrRegistroOvS3Entity,
      PqrRegistrosResponseS3Entity,
      PqrCasoEntity,
    ]),
    EventsGatewayModule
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
