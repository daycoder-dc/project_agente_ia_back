import { Body, Controller, Get, Post } from "@nestjs/common";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { UsuariosService } from "./usuarios.service";

@Controller({ path: 'usuarios', version: '1' })
export class UsuariosController {
  constructor (private readonly usuariosService: UsuariosService) {}

  @Get("all")
  async findAll() {
    return this.usuariosService.findAll();
  }

  @Post("create")
  async create(@Body() usuario: CrearUsuarioDto) {
    return this.usuariosService.create(usuario);
  }
}
