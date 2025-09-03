import { Body, Controller, Get, Post } from "@nestjs/common";
import { CrearModulo } from "./dto/crear-modulo";
import { ModulosService } from "./modulos.service";

@Controller({ path: "modulos", version: "1" })
export class ModulosController {
  constructor (private readonly modulosService: ModulosService) {}

  @Get()
  async findAll() {
    return this.modulosService.findAll();
  }

  @Post()
  async create(@Body() modulo: CrearModulo) {
    return this.modulosService.create(modulo);
  }
}
