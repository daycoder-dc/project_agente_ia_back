import { AWSS3Module } from "@shared/aws-s3/aws-s3.module";
import { PqrProcessService } from "./pqr_process.service";
import { ScheduleModule } from "@nestjs/schedule";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule,
    AWSS3Module,
    HttpModule,
  ],
  providers: [
    PqrProcessService
  ]
})
export class PqrProcessModule {}
