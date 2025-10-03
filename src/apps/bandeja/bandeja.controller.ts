import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Controller, Get, Session } from "@nestjs/common";
import { BandejaService } from "./bandeja.service";
import { BandejaDto } from "./dto/bandeja.dto";

@ApiTags("Bandeja")
@Controller({ version: "1", path: "bandeja" })
export class BandejaController {
  constructor (private readonly service: BandejaService) {}

  @ApiOperation({ summary: "Obtiene todos los registros de las base de datos de mercurio o afinia" })
  @ApiResponse({ type: [ BandejaDto ]})
  @Get("all")
  async findAll(@Session() session: Record<string, any>) {
    return this.service.findAll(session);
  }
}
