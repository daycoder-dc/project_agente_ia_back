import { Body, Controller, Get, Patch, Post, Query, Session } from "@nestjs/common";
import type { ISessionUsuario } from "@app/auth/auth.service";
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { UsuariosService } from "./usuarios.service";
import { ODataQueryDto } from "@shared/odata";

@Controller({ path: 'usuarios', version: '1' })
export class UsuariosController {
  constructor (private readonly usuariosService: UsuariosService) {}

  @ApiOperation({ summary: "Obtiene la información de todos los usuarios"})
  @ApiResponse({ status: 200 })
  @Get("all")
  async findAll() {
    return this.usuariosService.findAll();
  }

  @ApiOperation({ summary: "Obtiene la información de un usuario"})
  @ApiResponse({ status: 200 })
  @Get("find")
  async findOne(@Query() odata: ODataQueryDto) {
    return this.usuariosService.findOne(odata);
  }

  @Post("create")
  async create(@Body() usuario: CrearUsuarioDto, @Session() session: ISessionUsuario) {
    return this.usuariosService.create(usuario, session);
  }

  @Patch("update")
  async update(@Body() usuario: EditarUsuarioDto, @Query("id") id: number, @Session() session: ISessionUsuario) {
    return this.usuariosService.update(usuario, id, session);
  }
}
