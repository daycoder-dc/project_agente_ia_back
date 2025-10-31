import { PqrProcessService } from "./pqr_process.service";
import { ScheduleModule } from "@nestjs/schedule";
import { ConfigModule } from "@nestjs/config";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule,
    HttpModule,
  ],
  providers: [
    PqrProcessService
  ]
})
export class PqrProcessModule {}
