import { TiposMenusService } from "./tipos-menus.service";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Menús")
@Controller({ path: "menus/tipos", version: "1" })
export class TiposMenusController {
  constructor (private readonly tiposMenuService: TiposMenusService) {}

  @Get("all")
  async findAll() {
    return this.tiposMenuService.findAll();
  }
}
