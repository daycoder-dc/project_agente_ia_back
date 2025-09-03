import { Body, Controller, Get, Post } from "@nestjs/common";
import { MenusService } from "./menus.service";
import { CrearMenu } from "./dto/crear-menu";

@Controller({ path: "modulos/menus", version: '1' })
export class MenusController {
  constructor (private readonly menusService: MenusService) {}

  @Get("get-menu")
  async getMenu() {
    return this.menusService.getMenu();
  }

  @Get()
  async findAll() {
    return this.menusService.findAll();
  }

  @Post()
  async create(@Body() menu: CrearMenu) {
    return this.menusService.create(menu);
  }
}
