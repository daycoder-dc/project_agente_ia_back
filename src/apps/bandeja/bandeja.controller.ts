import { Body, Controller, Get, Post, Session } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { IABandejaChat } from "./dto/ia-bandeja-dto";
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

  @ApiOperation({ summary: "Agente IA"})
  @Post("agente")
  async agente_ia(@Body() dto: IABandejaChat[]) {
    return this.service.agente_ia(dto);
  }
}
