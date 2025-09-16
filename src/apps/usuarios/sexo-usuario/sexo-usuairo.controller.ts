import { SexoUsuarioService } from "./sexo-usuario.service";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Usuarios")
@Controller({ path: "usuarios/sexos", version: "1" })
export class SexoUsuarioController {
  constructor(private readonly sexoUsuarioService: SexoUsuarioService) {}

  @Get("all")
  async findAll() {
    return this.sexoUsuarioService.findAll();
  }
}
