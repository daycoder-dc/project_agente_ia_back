import { Body, Controller, Get, Param, Patch, Post, Query, Session } from "@nestjs/common";
import { EditarModuloDto } from "./dto/editar-modulo";
import { CrearModuloDto } from "./dto/crear-modulo";
import { ModulosService } from "./modulos.service";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Módulos")
@Controller({ path: "modulos", version: "1" })
export class ModulosController {
  constructor (private readonly modulosService: ModulosService) {}

  @Get("all")
  async findAll() {
    return this.modulosService.findAll();
  }

  @Get("find:id")
  async findOne(@Param("id") id: number) {
    return this.modulosService.finOne(id);
  }

  @Post("create")
  async create(@Body() modulo: CrearModuloDto, @Session() session: Record<string, any>) {
    return this.modulosService.create(modulo, session);
  }

  @Patch("update")
  async update(@Body() modulo: EditarModuloDto, @Query("id") id: number, @Session() session: Record<string, any>) {
    return this.modulosService.update(modulo, id, session);
  }
}
