import { Body, Controller, Get, Post, Put, Req, Res, Session } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
import { AuthUpdateDto } from "./dto/auth-update.dto";
import { Public } from "@decorator/public.decorator";
import type { Request, Response } from "express";
import { AuthDto } from "./dto/auth-usuario.dto";
import { AuthService } from "./auth.service";

@ApiTags("Autenticación")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor (private readonly authService: AuthService) {}

  @ApiExcludeEndpoint()
  @Get()
  async verify() {}

  @Public()
  @Post("log-in")
  async login(@Body() auth: AuthDto, @Res({ passthrough: true }) res: Response, @Session() session:Record<string, any>) {
    return this.authService.login(auth, res, session);
  }

  @Get("log-out")
  async logout(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
    return this.authService.logout(res, req);
  }

  @ApiExcludeEndpoint()
  @Get("get-user-info")
  async getUserInfo(@Session() session: Record<string, any>) {
    return this.authService.getUserInfo(session);
  }

  @ApiExcludeEndpoint()
  @Public()
  @Put("update")
  async update(@Body() auth: AuthUpdateDto, @Res({ passthrough: true }) res: Response, @Session() session: Record<string, any>) {
    return this.authService.update(auth, res, session);
  }
}
