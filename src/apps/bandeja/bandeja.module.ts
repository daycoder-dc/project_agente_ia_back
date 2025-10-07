import { PqrCasoEntity, PqrEstadoEntity } from "./entity/bandeja.entity";
import { BandejaController } from "./bandeja.controller";
import { ExcelService } from "@service/excel-service";
import { BandejaService } from "./bandeja.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ConfigModule,
    HttpModule,
    TypeOrmModule.forFeature([
      PqrCasoEntity,
      PqrEstadoEntity,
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
