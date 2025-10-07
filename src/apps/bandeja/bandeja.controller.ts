import { Body, Controller, Get, Post, Query, Res, Session, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { BandejaDto, ClientPqrInfoRequestDto } from "./dto/bandeja.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { IABandejaChat } from "./dto/ia-bandeja-dto";
import { BandejaService } from "./bandeja.service";
import type { Response } from "express";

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
  async agente_ia(@Body() dto: IABandejaChat[], @Session() session: any) {
    return this.service.agente_ia(dto, session);
  }

  @ApiExcludeEndpoint()
  @Get("download-report")
  async download_report(@Res() res: Response, @Session() session:any) {
    return this.service.download_report(res, session);
  }

  @Get("pqr-info")
  async pqr_info(@Query() client: ClientPqrInfoRequestDto, @Session() session: any) {
    return this.service.pqr_info(client, session);
  }

  @Post("load-pqr")
  @UseInterceptors(FileInterceptor("file"))
  async load_pqr(@UploadedFile() file:Express.Multer.File, @Res() res: Response, @Session() session: any) {
    return this.service.load_pqr(file, res, session);
  }
}
