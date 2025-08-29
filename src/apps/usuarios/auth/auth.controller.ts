import { AuthUsuarioDto } from "./dto/auth-usuario.dto";
import { Public } from "@decorator/public.decorator";
import { Body, Controller, Get, HttpCode,
HttpStatus, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import type { Response } from "express";

@Controller({ path: "usuarios/auth", version: "1" })
export class AuthController {
  constructor (private readonly authService: AuthService) {}

  @Public()
  @Post()
  async findOne(@Body() auth: AuthUsuarioDto, @Res({ passthrough: true }) res: Response) {
    return this.authService.findOne(auth, res);
  }

  @Get("log-out")
  async close(@Res({ passthrough: true }) res: Response) {
    return this.authService.close(res);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async verify() {}
}
