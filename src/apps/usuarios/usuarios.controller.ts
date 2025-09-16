import { Body, Controller, Get, Patch, Post, Query, Session } from "@nestjs/common";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { UsuariosService } from "./usuarios.service";

@Controller({ path: 'usuarios', version: '1' })
export class UsuariosController {
  constructor (private readonly usuariosService: UsuariosService) {}

  @Get("all")
  async findAll() {
    return this.usuariosService.findAll();
  }

  @ApiOperation({ summary: "Obtiene los datos de un solo usuario"})
  @ApiResponse({ status: 200 })
  @Get("find")
  async findOne(@Query("filter") filter: string) {
    return this.usuariosService.findOne(filter);
  }

  @Post("create")
  async create(@Body() usuario: CrearUsuarioDto, @Session() session: Record<string, any>) {
    return this.usuariosService.create(usuario, session);
  }

  @Patch("update")
  async update(@Body() usuario: EditarUsuarioDto, @Query("id") id: number, @Session() session: Record<string, any>) {
    return this.usuariosService.update(usuario, id, session);
  }
}
