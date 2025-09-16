import { EmailsService } from "./emails.service";
import { ConfigModule } from "@nestjs/config";
import { Module } from "@nestjs/common";

@Module({
  imports: [ ConfigModule ],
  providers: [ EmailsService ],
  exports: [ EmailsService ]
})
export class EmailsModule {}
