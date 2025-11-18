import { EventsGatewayModule } from "@shared/events-gateway/events-gateway.module";
import { PqrRegistrosResponseS3Entity } from "./entity/pqr_registros_response_s3";
import { PqrRegistrosVerbalesS3 } from "./entity/pqr_registros_verbales_s3";
import { PqrRegistrosEscritasS3 } from "./entity/pqr_registros_escritas_s3";
import { AWSDynamoDbModule } from "@shared/aws-dynamo/aws-dynamo.module";
import { PqrRegistroOvS3Entity } from "./entity/pqr_registros_ov_s3";
import { PqrUnificadaEntity } from "./entity/pqr_unificada";
import { PqrHistorialEntity } from "./entity/pqr-historial";
import { PqrChecklistEntity } from "./entity/pqr-checklist";
import { AWSS3Module } from "@shared/aws-s3/aws-s3.module";
import { BandejaController } from "./bandeja.controller";
import { ExcelService } from "@service/excel-service";
import { EscritosServices } from "./escritas.service";
import { PqrEstadoEntity } from "./entity/pqr-estado";
import { OVirtualService } from "./ovirtual.service";
import { VerbalesService } from "./verbales.service";
import { BandejaService } from "./bandeja.service";
import { PqrChatEntity } from "./entity/pqr-chat";
import { PqrCasoEntity } from "./entity/pqr-caso";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    AWSDynamoDbModule,
    ConfigModule,
    AWSS3Module,
    HttpModule,
    TypeOrmModule.forFeature([
      PqrRegistrosResponseS3Entity,
      PqrRegistrosEscritasS3,
      PqrRegistrosVerbalesS3,
      PqrRegistroOvS3Entity,
      PqrChecklistEntity,
      PqrHistorialEntity,
      PqrUnificadaEntity,
      PqrEstadoEntity,
      PqrChatEntity,
      PqrCasoEntity,
    ]),
    EventsGatewayModule
  ],
  controllers: [
    BandejaController
  ],
  providers: [
    EscritosServices,
    VerbalesService,
    OVirtualService,
    BandejaService,
    ExcelService,
  ],
  exports: [
    BandejaService
  ]
})
export class BandejaModule {}
