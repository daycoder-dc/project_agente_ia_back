import { RelacionMenusService } from "./relacion-menus.service";
import { CrearRelacionMenu } from "./dto/crear-relacion-menu";
import { Body, Controller, Get, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Menús")
@Controller({ path: "menus/relacion", version: "1" })
export class RelacionMenusController {
  constructor (private readonly relacionMenusService: RelacionMenusService) {}

  @Get("all")
  async findAll() {
    return this.relacionMenusService.findAll();
  }

  @Post("create")
  async create(@Body() relacion: CrearRelacionMenu) {
    return this.relacionMenusService.create(relacion);
  }
}
