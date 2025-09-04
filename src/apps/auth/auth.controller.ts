import { Body, Controller, Get, Post, Req, Res, Session } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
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
  async findOne(@Body() auth: AuthDto, @Res({ passthrough: true }) res: Response, @Session() session:Record<string, any>) {
    return this.authService.findOne(auth, res, session);
  }

  @Get("log-out")
  async close(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
    return this.authService.close(res, req);
  }
}
