import { OdataService } from "./odata.service";
import { Module } from "@nestjs/common";

@Module({
  providers: [OdataService],
  exports: [OdataService]
})
export class OdataModule {}
