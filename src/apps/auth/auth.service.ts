import { ForbiddenException, HttpStatus, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { COOKIE_LOGIN, COOKIE_LOGOUT } from "@app/usuarios/usuarios.constants";
import { UsrUsuariosEntity } from "@app/usuarios/entity/usr_usuarios.entity";
import { UsuariosService } from "@app/usuarios/usuarios.service";
import { UserContext } from "@app/usuarios/usuarios.enum";
import { AuthUpdateDto } from "./dto/auth-update.dto";
import { AuthDto } from "./dto/auth-usuario.dto";
import { Request, Response } from "express";
import { JwtService } from "@nestjs/jwt";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class AuthService {
  constructor(
    private readonly dts: DataSource,
    private readonly jwt: JwtService,
    private readonly usuarioService: UsuariosService
  ) { }

  async login(auth: AuthDto, res: Response, session: Record<string, any>) {
    const filter = `$.username eq ${auth.username}`;
    const select = [
      "$.id", "$.password", "$.habilitado", "$.username", "$.estado_id",
      "$.actualiza_password", "$.contexto", "persona.nombres",
      "persona.apellidos", "persona.identificacion",
      "persona.correo",// "persona.rol_id", "persona.proyecto_id"
    ].join(",");

    const usuarioEnt = await this.usuarioService.findOne({ filter, select });

    if (usuarioEnt == null) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    if (usuarioEnt.habilitado == false) {
      throw new ForbiddenException("USER_INACTIVE");
    }

    const isMatch = await bcryt.compare(auth.password, usuarioEnt.password);

    if (isMatch == false) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    /** Verficación de la actualización de contraseña */
    if (usuarioEnt.actualiza_password == true && usuarioEnt.contexto == UserContext.LOGIN) {
      throw new ForbiddenException("PASSWORD_CHANGE_REQUIRED");
    }

    const token = this.jwt.sign({ sub: usuarioEnt.id });

    /** Cookie para la autenticación */
    res.cookie(COOKIE_LOGIN, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax"
    });

    /** Cookie para el login */
    res.cookie(COOKIE_LOGOUT, "", {
      maxAge: 0
    });

    /** Sesión del usuarios */
    session["usuario"] = {
      id: usuarioEnt.id,
      username: usuarioEnt.username,
      estado: usuarioEnt.estado_id,
      nombres: usuarioEnt.persona.nombres,
      apellidos: usuarioEnt.persona.apellidos,
      identificacion: usuarioEnt.persona.identificacion,
      correo: usuarioEnt.persona.correo,
      rol_id: usuarioEnt.persona.rol_id,
      proyecto_id: usuarioEnt.persona.proyecto_id
    };

    return {
      message: "LOGIN_SUCCESSFULL"
    }
  }

  async logout(res: Response, req: Request) {
    req.session.destroy((err) => { });
    res.clearCookie("vendetta");
    res.clearCookie("eccentric");

    return { status: HttpStatus.OK }
  }

  async getUserInfo(session: Record<string, any>) {
    const filter = `$.id eq ${session.usuario.id} and $.habilitado eq true`;
    return await this.usuarioService.findOne({ filter });
  }

  async update(auth: AuthUpdateDto, res: Response, session: Record<string, any>) {
    const filter = `$.username eq ${auth.username}`;
    const select = [
      "$.id", "$.password", "$.habilitado", "$.username", "$.estado_id",
      "$.actualiza_password", "$.contexto", "persona.nombres",
      "persona.apellidos", "persona.identificacion",
      "persona.correo", "persona.rol_id", "persona.proyecto_id"
    ].join(",");

    const usuarioEnt = await this.usuarioService.findOne({ filter, select });

    if (usuarioEnt == null) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    const isMatch = await bcryt.compare(auth.password, usuarioEnt.password);

    if (isMatch == false) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    try {
      await this.dts.transaction(async (transaction) => {
        const data = {
          password: bcryt.hashSync(auth.new_password,10),
          actualiza_password: false,
          contexto: ""
        };

        await transaction.update(UsrUsuariosEntity,{ id: usuarioEnt.id }, data);
      })
    } catch (error) {
      throw new InternalServerErrorException("FAILED_UPDATE_PASSWORD", {
        cause: error
      });
    }

    const token = this.jwt.sign({ sub: usuarioEnt.id });

    /** Cookie para la autenticación */
    res.cookie(COOKIE_LOGIN, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax"
    });

    /** Cookie para el login */
    res.cookie(COOKIE_LOGOUT, "", {
      maxAge: 0
    });

    /** Sesión del usuarios */
    session["usuario"] = {
      id: usuarioEnt.id,
      username: usuarioEnt.username,
      estado: usuarioEnt.estado_id,
      nombres: usuarioEnt.persona.nombres,
      apellidos: usuarioEnt.persona.apellidos,
      identificacion: usuarioEnt.persona.identificacion,
      correo: usuarioEnt.persona.correo,
      rol_id: usuarioEnt.persona.rol_id,
      proyecto_id: usuarioEnt.persona.proyecto_id
    };

    return {
      message: "LOGIN_SUCCESSFULL"
    }
  }
}
