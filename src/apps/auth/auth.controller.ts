import { Body, Controller, Get, Post, Put, Req, Res, Session, Query } from "@nestjs/common";
import { ApiExcludeEndpoint, ApiTags } from "@nestjs/swagger";
import { AuthRecovery } from "./dto/auth-recovery.dto";
import { AuthUpdateDto } from "./dto/auth-update.dto";
import { Public } from "@decorator/public.decorator";
import type {ISessionUsuario} from "./auth.service";
import type { Request, Response } from "express";
import { AuthDto } from "./dto/auth-usuario.dto";
import { AuthService } from "./auth.service";

@ApiTags("Autenticación")
@Controller({ path: "auth", version: "1" })
export class AuthController {
  constructor (private readonly authService: AuthService) {}

  @ApiExcludeEndpoint()
  @Get()
  async verify(@Session() session: ISessionUsuario) {
    return this.authService.verify(session);
  }

  @Public()
  @Post("log-in")
  async login(@Body() auth: AuthDto, @Res({ passthrough: true }) res: Response, @Session() session: ISessionUsuario) {
    return this.authService.login(auth, res, session);
  }

  @Get("log-out")
  async logout(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
    return this.authService.logout(res, req);
  }

  @ApiExcludeEndpoint()
  @Get("get-user-info")
  async getUserInfo(@Session() session: ISessionUsuario) {
    return this.authService.getUserInfo(session);
  }

  @ApiExcludeEndpoint()
  @Public()
  @Put("update")
  async update(@Body() auth: AuthUpdateDto, @Res({ passthrough: true }) res: Response, @Session() session: ISessionUsuario) {
    return this.authService.update(auth, res, session);
  }

  @ApiExcludeEndpoint()
  @Public()
  @Get("confirm-email")
  async confirmEmail(@Query("email") email:string) {
    return this.authService.confirmEmail(email);
  }

  @ApiExcludeEndpoint()
  @Public()
  @Get("confirm-code")
  async confirmCode(@Query("email") email: string, @Query("code") code: string) {
    return this.authService.confirmCode(email, code);
  }

  @ApiExcludeEndpoint()
  @Public()
  @Put("recovery-pass")
  async recoveryPassowrd(@Body() dto: AuthRecovery) {
    return this.authService.recoveryPassword(dto);
  }
}
