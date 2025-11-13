import { Body, Controller, Get, Param, ParseArrayPipe, Patch, Post, Query, Session } from "@nestjs/common";
import { ApiBody, ApiExcludeEndpoint, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { ISessionUsuario } from "@app/auth/auth.service";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenusService } from "./menus.service";
import { ODataQueryDto } from "@shared/odata";

@ApiTags("Menús")
@Controller({ path: "menus", version: '1' })
export class MenusController {
  constructor (private readonly menusService: MenusService) {}

  @ApiOperation({ summary: "Obtiene la información de todos los menús"})
  @ApiResponse({ status: 200 })
  @Get("all")
  async findAll() {
    return this.menusService.findAll();
  }

  @ApiOperation({ summary: "Obtiene la información de un menú"})
  @ApiResponse({ status: 200 })
  @Get("find")
  async findOne(@Query() odata: ODataQueryDto) {
    return this.menusService.findOne(odata)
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

  @ApiExcludeEndpoint()
  @Get("get-menus-access")
  async getmenusAccess(@Session() session:ISessionUsuario) {
    return this.menusService.getMenusAccess(session);
  }

  @ApiExcludeEndpoint()
  @Get("get-menus-relaciones")
  async getMenusRelaciones() {
    return this.menusService.getMenusRelaciones();
  }

  @ApiExcludeEndpoint()
  @Get("get-menu-permisos")
  async getMenuPermisos(@Session() session: ISessionUsuario) {
    return this.menusService.getMenuPermisos(session);
  }

  @ApiExcludeEndpoint()
  @Get("verify")
  async verify(@Query("path") path: string, @Session() session: ISessionUsuario) {
    return this.menusService.verfy(path, session);
  }
}
