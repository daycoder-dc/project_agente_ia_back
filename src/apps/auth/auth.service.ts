import { UsrUsuariosEntity } from "@app/usuarios/entity/usr_usuarios.entity";
import { UsuariosService } from "@app/usuarios/usuarios.service";
import { AuthDto } from "./dto/auth-usuario.dto";
import { ForbiddenException, HttpStatus, Injectable, InternalServerErrorException,
  UnauthorizedException } from "@nestjs/common";
import { Request, Response } from "express";
import { JwtService } from "@nestjs/jwt";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class AuthService {
  constructor (
    private readonly dts: DataSource,
    private readonly jwt: JwtService,
    private readonly usuarioService: UsuariosService
  ) {}

  async login(auth: AuthDto, res: Response, session: Record<string, any>) {
    let usuario: UsrUsuariosEntity | null;

    try {
      usuario = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("u")
        .select()
        .addSelect("u.password")
        .leftJoinAndSelect("u.persona", "p", "p.eliminado = :eliminado", {
          eliminado: false
        })
        .where("u.eliminado = :eliminado and u.username = :username", {
          username: auth.username,
          eliminado: false
        })
        .getOne();
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el usuario.", {
        cause: error
      });
    }

    if (usuario == null) {
      throw new UnauthorizedException("El usuario es incorrecto");
    }

    if (usuario.habilitado == false) {
      throw new ForbiddenException("Usuario inactivo");
    }

    const isMatch = await bcryt.compare(auth.password, usuario.password);

    if (isMatch == false) {
      throw new UnauthorizedException("La contraseña es incorrecta.");
    }

    const token = this.jwt.sign({ sub: usuario.id });

    /** Cookie para la autenticación */
    res.cookie("vendetta", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax"
    });

    /** Cookie para el login */
    res.cookie("rubbing", "", {
      maxAge: 0
    });

    /** Sesión del usuarios */
    session["usuario"] = {
      id: usuario.id,
      username: usuario.username,
      estado: usuario.estado_id,
      nombres: usuario.persona.nombres,
      apellidos: usuario.persona.apellidos,
      identificacion: usuario.persona.identificacion,
      correo: usuario.persona.correo,
      rol_id: usuario.persona.rol_id,
      proyecto_id: usuario.persona.proyecto_id
    };

    return {
      message: "¡Sesión exitosa!"
    }
  }

  async logout(res: Response, req: Request) {
    req.session.destroy((err) => {});
    res.clearCookie("vendetta");
    res.clearCookie("eccentric");

    return { status: HttpStatus.OK }
  }

  async getUserInfo(session: Record<string, any>) {
    const filter = `$.id eq ${session.usuario.id} and $.habilitado eq true`;
    return await this.usuarioService.findOne({ filter });
  }
}
