import {BadRequestException, ForbiddenException, HttpException, HttpStatus, Injectable,
  InternalServerErrorException, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { COOKIE_LOGIN, COOKIE_LOGOUT, COOKIE_SESSION } from "@config/constants";
import { UsrUsuariosEntity } from "@app/usuarios/entity/usr_usuarios.entity";
import { UserContext, UserState } from "@app/usuarios/usuarios.enum";
import { UsuariosService } from "@app/usuarios/usuarios.service";
import { EmailsService } from "@shared/emails/emails.service";
import { AuthRecovery } from "./dto/auth-recovery.dto";
import { AuthUpdateDto } from "./dto/auth-update.dto";
import { AuthDto } from "./dto/auth-usuario.dto";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import { JwtService } from "@nestjs/jwt";
import randomNumber from "random-number";
import { Session } from "express-session";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class AuthService {
  constructor(
    private readonly dts: DataSource,
    private readonly jwt: JwtService,
    private readonly usuarioService: UsuariosService,
    private readonly emailService: EmailsService,
    private readonly confg: ConfigService
  ) { }

  async login(auth: AuthDto, res: Response, session: ISessionUsuario) {
    const filter = `$.username eq ${auth.username}`;
    const env = this.confg.get<string>("server.env");

    const usuarioEnt = await this.dts.getRepository(UsrUsuariosEntity)
      .createQueryBuilder("usuario")
      .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
      .leftJoinAndSelect("persona.rol", "rol", "rol.eliminado = false and rol.habilitado = true")
      .leftJoinAndSelect("persona.proyecto", "proyecto", "proyecto.eliminado = false and proyecto.habilitado = true")
      .leftJoinAndSelect("usuario.estado", "estado")
      .addSelect("usuario.password")
      .where("usuario.eliminado = false and usuario.username = :username", { username: auth.username})
      .getOne();

    if (usuarioEnt == null) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    if (usuarioEnt.habilitado == false) {
      throw new ForbiddenException("USER_INACTIVE");
    }

    if (usuarioEnt.fecha_bloqueo_login != null) {
      const lockDateUntil = Date.parse(usuarioEnt.fecha_bloqueo_login);
      const currentDate = Date.now();

      if (currentDate <= lockDateUntil) {
        throw new UnauthorizedException("BLOCKED_ACCOUNT", {
          cause: {
            lockDateUntil: usuarioEnt.fecha_bloqueo_login
          }
        });
      }
      else {
        await this.dts.transaction(async (transaction) => {
          await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, {
            estado_id: UserState.ACTIVO,
            intentos_login: 0,
            fecha_bloqueo_login: null
          });
        });
      }
    }

    const isMatch = bcryt.compareSync(auth.password, usuarioEnt.password);

    /** Intentos de login */
    if (isMatch == false) {
      const date = new Date();
      const intents = usuarioEnt.intentos_login + 1;

      const data: Record<string, any> = {
        intentos_login: intents,
        actualiza_password: false
      };

      if (intents == 3) {
        date.setMinutes(date.getMinutes() + 30);
        data["estado_id"] = UserState.BLOQUEADO;
        data["fecha_bloqueo_login"] = date.toISOString();

        this.emailService.sendMail({
          to: usuarioEnt.persona.correo,
          subject: "Bloqueo de cuenta",
          template: {
            name: "login-blocked",
            local: {
              nombre: usuarioEnt.persona.nombres.split(" ").at(0),
              fecha_desbloqueo: date.toLocaleString("ES-CO")
            }
          }
        });
      }

      await this.dts.transaction(async (transaction) => {
        await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, data);
      });

      throw new UnauthorizedException("LOGIN_INCORRECT", {
        cause: {
          intents: intents,
          lockDateUntil: data["fecha_bloqueo_login"] || null
        }
      });
    }

    /** Verficación de la actualización de contraseña */
    if (usuarioEnt.actualiza_password == true && usuarioEnt.contexto == UserContext.LOGIN) {
      throw new ForbiddenException("PASSWORD_CHANGE_REQUIRED");
    }

    const token = this.jwt.sign({ sub: usuarioEnt.id });

    res.clearCookie(COOKIE_LOGOUT);

    /** Cookie para la autenticación */
    res.cookie(COOKIE_LOGIN, token, {
      httpOnly: true,
      secure: env != "dev",
      sameSite: env != "dev" ? "none" : "lax",
      path: "/"
    });

    /** Sesión del usuarios */
    session.data = {
      id: usuarioEnt.id,
      username: usuarioEnt.username,
      estado: usuarioEnt.estado_id,
      is_admin: usuarioEnt.is_admin,
      nombres: usuarioEnt.persona.nombres,
      apellidos: usuarioEnt.persona.apellidos,
      identificacion: usuarioEnt.persona.identificacion,
      correo: usuarioEnt.persona.correo,
      rol_id: usuarioEnt.persona.rol_id,
      area: usuarioEnt.persona.area_id as "escritas" | "verbales" | null,
      proyecto: {
        id: usuarioEnt.persona.proyecto.id,
        nombre: usuarioEnt.persona.proyecto.nombre
      },
      chat: {
        session_id: ""
      }
    } as ISessionUsuario["data"]

    return {
      message: "LOGIN_SUCCESSFULL"
    }
  }

  async logout(res: Response, req: Request) {
    req.session.destroy((err) => { });
    res.clearCookie(COOKIE_LOGIN);
    res.clearCookie(COOKIE_SESSION);

    return { message: "LOGOUT_SUCCESSFULL" }
  }

  async getUserInfo(session: ISessionUsuario) {
    const filter = `$.id eq ${session.data.id} and $.habilitado eq true`;
    return await this.usuarioService.findOne({ filter });
  }

  async update(auth: AuthUpdateDto, res: Response, session: ISessionUsuario) {
    const usuarioEnt = await this.dts.getRepository(UsrUsuariosEntity)
      .createQueryBuilder("usuario")
      .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
      .leftJoinAndSelect("persona.rol", "rol", "rol.eliminado = false and rol.habilitado = true")
      .leftJoinAndSelect("persona.proyecto", "proyecto", "proyecto.eliminado = false and proyecto.habilitado = true")
      .leftJoinAndSelect("usuario.estado", "estado")
      .addSelect("usuario.password")
      .where("usuario.eliminado = false and usuario.username = :username", { username: auth.username})
      .getOne();

    if (usuarioEnt == null) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    const isMatch = await bcryt.compare(auth.password, usuarioEnt.password);

    if (isMatch == false) {
      throw new UnauthorizedException("LOGIN_INCORRECT");
    }

    if (usuarioEnt.actualiza_password == false) {
      throw new UnauthorizedException("UPDATE_PASSWORD_UNAUTHORIZED");
    }

    if (usuarioEnt.contexto != "LOGIN") {
      throw new UnauthorizedException("UPDATEF_PASSWORD_UNAUTHORIZED");
    }

    try {
      await this.dts.transaction(async (transaction) => {
        const data = {
          password: bcryt.hashSync(auth.new_password, 10),
          actualiza_password: false,
          contexto: null
        };

        await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, data);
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
    session.data = {
      id: usuarioEnt.id,
      username: usuarioEnt.username,
      estado: usuarioEnt.estado_id,
      is_admin: usuarioEnt.is_admin,
      nombres: usuarioEnt.persona.nombres,
      apellidos: usuarioEnt.persona.apellidos,
      identificacion: usuarioEnt.persona.identificacion,
      correo: usuarioEnt.persona.correo,
      rol_id: usuarioEnt.persona.rol_id,
      area: usuarioEnt.persona.area_id as "escritas" | "verbales" | null,
      proyecto: {
        id: usuarioEnt.persona.proyecto_id,
        nombre: usuarioEnt.persona.proyecto.nombre
      },
      chat: {
        session_id: ""
      }
    };

    return {
      message: "LOGIN_SUCCESSFULL"
    }
  }

  async confirmEmail(email: string) {
    try {
      const usuarioEnt = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .where("usuario.eliminado = false and usuario.habilitado = true")
        .andWhere("persona.correo = :email", { email })
        .getOne();

      if (!usuarioEnt) {
        throw new NotFoundException("EMAIL_NOT_VALID");
      }

      if (usuarioEnt.fecha_bloqueo_recovery != null) {
        const lockDateUntil = Date.parse(usuarioEnt.fecha_bloqueo_recovery);
        const currentDate = Date.now();

        if (currentDate <= lockDateUntil) {
          throw new UnauthorizedException("BLOCKED_ACCOUNT", {
            cause: {
              lockDateUntil: usuarioEnt.fecha_bloqueo_recovery
            }
          });
        }
        else {
          await this.dts.transaction(async (transaction) => {
            await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, {
              estado_id: UserState.ACTIVO,
              intentos_recovery: 0,
              fecha_bloqueo_recovery: null
            });
          });
        }
      }

      const codigo = randomNumber({ min: 1111, max: 9999, integer: true });

      await this.dts.transaction(async (transaction) => {
        await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, {
          codigo: String(codigo),
          contexto: "RECOVERY"
        })
      });

      await this.emailService.sendMail({
        to: email,
        subject: "Restablecimiento de contraseña",
        template: {
          name: "verify-code",
          local: {
            nombre_usuario: usuarioEnt.persona.nombres.split(" ").at(0),
            codigo_verificacion: String(codigo).split("")
          }
        }
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), {
          cause: error.cause
        });
      }

      throw new InternalServerErrorException("INTERNAL_SERVER_ERROR", {
        cause: error
      });
    }
  }

  async confirmCode(email: string, code: string) {
    try {
      const usuarioEnt = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .where("usuario.eliminado = false")
        .andWhere("persona.correo = :correo", { correo: email })
        .getOne();

      if (usuarioEnt == null) {
        throw new UnauthorizedException("EMAIL_NOT_VALID");
      }

      if (usuarioEnt.codigo != code) {
        const fecha = new Date();
        const intentos = usuarioEnt.intentos_recovery + 1;

        const data: Record<string, any> = {
          intentos_recovery: intentos,
          actualiza_password: false
        }

        if (intentos == 3) {
          fecha.setMinutes(fecha.getMinutes() + 30);
          data['estado_id'] = UserState.BLOQUEADO;
          data['fecha_bloqueo_recovery'] = fecha.toISOString();
        }

        await this.dts.transaction(async (transaction) => {
          await transaction.update(UsrUsuariosEntity, {
            id: usuarioEnt.id
          }, data);
        });

        throw new HttpException("TOKEN_NOT_VALID", HttpStatus.BAD_REQUEST, {
          cause: {
            intents: intentos,
            lockDateUntil: fecha.toISOString()
          }
        });
      }

      await this.dts.transaction(async (transaction) => {
        await transaction.update(UsrUsuariosEntity, {
          id: usuarioEnt.id
        }, {
          estado_id: UserState.ACTIVO,
          actualiza_password: true,
          intentos_recovery: 0,
          fecha_bloqueo_recovery: null,
          codigo: null,
        });
      });
    }
    catch (httpError) {
      if (httpError instanceof HttpException) {
        throw new HttpException(httpError.message, httpError.getStatus(), {
          cause: httpError.cause
        });
      }

      console.error(httpError);
      throw new InternalServerErrorException("INTERNAL_SERVER_ERROR", {
        cause: httpError
      });
    }
  }

  async recoveryPassword(dto:AuthRecovery) {
    try {
      const usuarioEnt = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .addSelect("usuario.password")
        .where("usuario.eliminado = false and usuario.habilitado = true")
        .andWhere("persona.correo = :correo", { correo: dto.email })
        .getOne();

      if (!usuarioEnt) {
        throw new NotFoundException("EMAIL_NOT_VALID");
      }

      if (usuarioEnt.actualiza_password == false) {
        throw new UnauthorizedException("RECOVERY_UNAUTHORIZED");
      }

      if (usuarioEnt.contexto != "RECOVERY") {
        throw new UnauthorizedException("RECOVERY_UNAUTHORIZED");
      }

      const old_password = usuarioEnt.password;

      if (bcryt.compareSync(dto.password, old_password)) {
        throw new BadRequestException("PASSWORD_NOT_ALLOWED");
      }

      await this.dts.transaction(async (transaction) => {
        await transaction.update(UsrUsuariosEntity, { id: usuarioEnt.id }, {
          password: bcryt.hashSync(dto.password, 10),
          actualiza_password: false,
          contexto: null
        })
      });

      return {
        message: "UPDATE_PASSWORD_SUCCESSFULL"
      }
    }
    catch (httpError) {
      if (httpError instanceof HttpException) {
        throw new HttpException(httpError.message, httpError.getStatus(), {
          cause: httpError.cause
        });
      }

      console.error(httpError);
      throw new InternalServerErrorException("INTERNAL_SERVER_ERROR", {
        cause: httpError
      });
    }
  }

  async verify(session: ISessionUsuario) {
    if (session.data == undefined) {
      session.destroy(() => {});
      throw new UnauthorizedException("UNAUTHORIZED_ACCESS");
    }
  }
}

export interface ISessionUsuario extends Session {
  data: {
    id: number;
    username: string;
    estado: number;
    is_admin: boolean;
    nombres: string;
    apellidos: string;
    identificacion: string;
    correo: string;
    rol_id: number;
    proyecto: {
      id: number;
      nombre: string;
    };
    area: "escritas" | "verbales" | "todos" | null,
    chat: {
      session_id: ""
    }
  }
}
