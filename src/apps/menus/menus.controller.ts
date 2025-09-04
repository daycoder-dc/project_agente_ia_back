import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenusService } from "./menus.service";

@ApiTags("Menús")
@Controller({ path: "menus", version: '1' })
export class MenusController {
  constructor (private readonly menusService: MenusService) {}

  @ApiExcludeEndpoint()
  @Get("get-menu")
  async getMenu() {
    return this.menusService.getMenu();
  }

  @Get("all")
  async findAll() {
    console.log("OK");
    return this.menusService.findAll();
  }

  @Get("find:id")
  async findOne(@Param("id") id: number) {
    return this.menusService.findOne(id);
  }

  @Post("create")
  async create(@Body() menu: CrearMenuDto) {
    return this.menusService.create(menu);
  }

  @Patch("update")
  async update(@Body() menu: EditarMenuDto, @Query("id") id: number) {
    return this.menusService.update(menu, id);
  }
}
