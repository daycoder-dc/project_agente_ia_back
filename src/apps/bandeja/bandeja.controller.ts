import { Body, Controller, Get, Post, Query, Res, Session, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { BandejaService } from "./bandeja.service";
import { BandejaDto } from "./dto/bandeja.dto";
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

  @ApiOperation({ summary: "Chat IA"})
  @Post("chat")
  @UseInterceptors(FileInterceptor("file"))
  async chat(@Session() session: any, @Body("data") dto: string, @UploadedFile() file?: Express.Multer.File) {
    return this.service.chat(session, dto, file);
  }

  @ApiExcludeEndpoint()
  @Get("download-report")
  async download_report(@Res() res: Response, @Session() session:any) {
    return this.service.download_report(res, session);
  }

  @ApiOperation({ summary: "Obtiene la información del pqr"})
  @Get("pqr-info")
  async pqr_info(@Query("id") id: number, @Query("table") table: string, @Session() session: any) {
    return this.service.pqr_info(id, table, session);
  }

  @ApiOperation({ summary: "Cargar un pqr al agente" })
  @Post("pqr-upload")
  @UseInterceptors(FileInterceptor("file"))
  async pqr_upload(@Session() session: any, @Body("data") dto: string, @UploadedFile() file:Express.Multer.File) {
    return this.service.pqr_upload(session, dto, file);
  }
}
