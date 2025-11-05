import { Body, Controller, Get, Post, Query, Res, Session, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { BandejaCasosIds, BandejaDto, BandejaPqrInfoDto } from "./dto/bandeja.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { BandejaService } from "./bandeja.service";
import type { Response } from "express";

@ApiTags("Bandeja")
@Controller({ version: "1", path: "bandeja" })
export class BandejaController {
  constructor (private readonly service: BandejaService) {}

  @ApiOperation({ summary: "Obtiene todos los registros de las base de datos de mercurio o afinia" })
  @ApiResponse({ type: [ BandejaDto ]})
  @Get("all")
  async findAll(@Session() session: any) {
    return this.service.findAll(session.usuario);
  }

  @ApiOperation({ summary: "Obtiene la información del pqr"})
  @ApiResponse({ status: 200, type: BandejaPqrInfoDto })
  @Get("pqr-info")
  async fineOne(@Session() session: any, @Query("id") id: number) {
    return this.service.fineOne(session.usuario, id);
  }

  @ApiOperation({ summary: "Chat IA"})
  @Post("chat")
  @UseInterceptors(FileInterceptor("file"))
  async chat(@Session() session: any, @Body("data") dto: string, @UploadedFile() file?: Express.Multer.File) {
    return this.service.chat(session.usuario, dto, file);
  }

  @ApiExcludeEndpoint()
  @Get("download-report")
  async download_report(@Session() session: any, @Res() res: Response) {
    return this.service.download_report(session.usuario, res);
  }

  @ApiOperation({ summary: "Cargar un pqr al agente" })
  @Post("pqr-upload")
  @UseInterceptors(FileInterceptor("file"))
  async pqr_upload(@Session() session: any, @Body("data") dto: string, @UploadedFile() file:Express.Multer.File) {
    return this.service.pqr_upload(session.usuario, dto, file);
  }

  @ApiExcludeEndpoint()
  @Get("download-file")
  async s3_download(@Query("path") path: string, @Res() res: Response) {
    return this.service.s3_download(path, res);
  }

  @ApiExcludeEndpoint()
  @Get("chat")
  async get_chat(@Query("caso_id") caso_id: number) {
    return this.service.get_chat(caso_id);
  }

  @ApiExcludeEndpoint()
  @Get("word-download")
  async word_download(@Query("path") path: string) {
    return this.service.word_download(path);
  }

  @ApiExcludeEndpoint()
  @Post("download-zip")
  async download_zip(@Body() casos_ids: BandejaCasosIds) {
    return this.service.download_zip(casos_ids);
  }
}
