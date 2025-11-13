import { Body, Controller, Get, Patch, Post, Query, Session } from "@nestjs/common";
import type { ISessionUsuario } from "@app/auth/auth.service";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { EditarRolDto } from "./dto/editar.rol";
import { RolesService } from "./roles.service";
import { CrearRolDto } from "./dto/crear-rol";
import { ODataQueryDto } from "@shared/odata";

@Controller({ path: "roles", version: "1" })
export class RolesController {
  constructor (private readonly rolesService: RolesService) {}

  @Get("all")
  async findAll() {
    return this.rolesService.findAll();
  }

  @ApiOperation({ summary: "Obtiene la información de un rol" })
  @ApiResponse({ status: 200 })
  @Get("find")
  async findOne(@Query() odata: ODataQueryDto) {
    return this.rolesService.findOne(odata);
  }

  @Post("create")
  async create(@Body() rol: CrearRolDto, @Session() session:ISessionUsuario) {
    return this.rolesService.create(rol, session);
  }

  @Patch("update")
  async update(@Body() rol: EditarRolDto, @Query("id") id: number, @Session() session: ISessionUsuario) {
    return this.rolesService.update(rol, id, session);
  }
}
