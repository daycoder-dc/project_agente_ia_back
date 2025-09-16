import { ProyectosService } from "./proyectos.service";
import { Body, Controller, Get, ParseArrayPipe, Post } from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { CrearProyectoDto } from "./dto/crear-proyecto.dto";

@ApiTags("Proyectos")
@Controller({ path: "proyectos", version:"1" })
export class ProyectosController {
  constructor(private readonly proyectosService: ProyectosService) {}

  @Get("all")
  async findAll() {
    return this.proyectosService.findAll();
  }

  @Post("create")
  @ApiBody({ type: [CrearProyectoDto]})
  async create(@Body(new ParseArrayPipe({ items: CrearProyectoDto })) proyectos: CrearProyectoDto[]) {
    return this.proyectosService.create(proyectos);
  }
}
