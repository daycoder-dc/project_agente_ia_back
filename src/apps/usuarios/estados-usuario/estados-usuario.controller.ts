import { EstadosUsuarioService } from "./estados-usuario.service";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Usuarios")
@Controller({ path:"usuarios/estados", version: "1" })
export class EstadosUsuarioController {
  constructor(private readonly estadosUsurioService: EstadosUsuarioService) {}

  @Get("all")
  async findAll() {
    return this.estadosUsurioService.findAll();
  }
}
