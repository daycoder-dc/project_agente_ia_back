import { TiposMenusService } from "./tipos-menus.service";
import { Controller, Get } from "@nestjs/common";

@Controller({ path: "modulos/menus/tipos", version: "1" })
export class TiposMenusController {
  constructor (private readonly tiposMenuService: TiposMenusService) {}

  @Get()
  async findAll() {
    return this.tiposMenuService.findAll();
  }
}
