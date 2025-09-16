import { Body, Controller, Get, Patch, Post, Query, Session } from "@nestjs/common";
import { EditarRolDto } from "./dto/editar.rol";
import { RolesService } from "./roles.service";
import { CrearRolDto } from "./dto/crear-rol";

@Controller({ path: "roles", version: "1" })
export class RolesController {
  constructor (private readonly rolesService: RolesService) {}

  @Get("all")
  async findAll() {
    return this.rolesService.findAll();
  }

  @Get("find")
  async findOne(@Query("filter") filter: string) {
    return this.rolesService.findOne(filter);
  }

  @Post("create")
  async create(@Body() rol: CrearRolDto, @Session() session:Record<string, any>) {
    return this.rolesService.create(rol, session);
  }

  @Patch("update")
  async update(@Body() rol: EditarRolDto, @Query("id") id: number, @Session() session: Record<string, any>) {
    return this.rolesService.update(rol, id, session);
  }
}
