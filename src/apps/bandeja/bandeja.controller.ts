import { Controller } from "@nestjs/common";
import { BandejaService } from "./bandeja.service";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Bandeja")
@Controller({ version: "1", path: "bandeja" })
export class BandejaController {
  constructor (private readonly service: BandejaService) {}
}
