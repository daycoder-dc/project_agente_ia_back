import { BandejaController } from "./bandeja.controller";
import { BandejaService } from "./bandeja.service";
import { ConfigModule } from "@nestjs/config";
import { Module } from "@nestjs/common";

@Module({
  imports: [ ConfigModule ],
  controllers: [ BandejaController ],
  providers: [ BandejaService ],
  exports: [ BandejaService ]
})
export class BandejaModule {}
