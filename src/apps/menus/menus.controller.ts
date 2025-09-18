import { Body, Controller, Get, Param, ParseArrayPipe, Patch, Post, Query, Session } from "@nestjs/common";
import { ApiBody, ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenusService } from "./menus.service";

@ApiTags("Menús")
@Controller({ path: "menus", version: '1' })
export class MenusController {
  constructor (private readonly menusService: MenusService) {}

  @ApiExcludeEndpoint()
  @Get("access")
  async access(@Session() session:Record<string, any>) {
    return this.menusService.access(session);
  }

  @Get("all")
  async findAll() {
    console.log("OK");
    return this.menusService.findAll();
  }

  @Get("find/:id")
  async findOne(@Param("id") id: number) {
    return this.menusService.findOne(id);
  }

  @Post("create")
  @ApiBody({ type: [ CrearMenuDto ]})
  async create(@Body(new ParseArrayPipe({ items: CrearMenuDto })) menu: CrearMenuDto[]) {
    return this.menusService.create(menu);
  }

  @Patch("update")
  async update(@Body() menu: EditarMenuDto, @Query("id") id: number) {
    return this.menusService.update(menu, id);
  }
}
