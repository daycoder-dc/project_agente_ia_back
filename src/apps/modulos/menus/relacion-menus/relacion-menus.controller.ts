import { RelacionMenusService } from "./relacion-menus.service";
import { CrearRelacionMenu } from "./dto/crear-relacion-menu";
import { Body, Controller, Get, Post } from "@nestjs/common";

@Controller({ path: "modulos/menus/relacion", version: "1" })
export class RelacionMenusController {
  constructor (private readonly relacionMenusService: RelacionMenusService) {}

  @Get()
  async findAll() {
    return this.relacionMenusService.findAll();
  }

  @Post()
  async create(@Body() relacion: CrearRelacionMenu) {
    return this.relacionMenusService.create(relacion);
  }
}
