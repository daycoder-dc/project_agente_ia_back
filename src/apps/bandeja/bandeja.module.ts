import { BandejaController } from "./bandeja.controller";
import { BandejaService } from "./bandeja.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [],
  controllers: [ BandejaController ],
  providers: [ BandejaService ],
  exports: [ BandejaService ]
})
export class BandejaModule {}
