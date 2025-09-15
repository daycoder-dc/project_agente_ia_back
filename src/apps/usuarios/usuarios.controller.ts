import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { Body, Controller, Get, Param,
  Patch, Post, Query, Session } from "@nestjs/common";
import { UsuariosService } from "./usuarios.service";

@Controller({ path: 'usuarios', version: '1' })
export class UsuariosController {
  constructor (private readonly usuariosService: UsuariosService) {}

  @Get("all")
  async findAll() {
    return this.usuariosService.findAll();
  }

  @Get("find/:id")
  async findOne(@Param("id") id: number) {
    return this.usuariosService.finOne(id);
  }

  @Post("create")
  async create(@Body() usuario: CrearUsuarioDto, @Session() session: Record<string, any>) {
    return this.usuariosService.create(usuario, session);
  }

  @Patch("update")
  async update(@Body() usuario: EditarUsuarioDto, @Query("id") id: number, @Session() session: Record<string, any>) {
    return this.usuariosService.update(usuario, id, session);
  }

  @Get("test-email")
  async testEMail() {
    return this.usuariosService.testEmail();
  }
}
