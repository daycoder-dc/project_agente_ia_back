import { UsrUsuariosEntity } from "@app/usuarios/entity/usr_usuarios.entity";
import { AuthDto } from "./dto/auth-usuario.dto";
import { HttpStatus, Injectable, InternalServerErrorException,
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
  ) {}

  async findOne(auth: AuthDto, res: Response, session: Record<string, any>) {
    let usuario: UsrUsuariosEntity | null;

    try {
      usuario = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usr")
        .select(["usr.id", "usr.correo", "usr.estado_id"])
        .addSelect("usr.password")
        .where("usr.eliminado = :eliminado and usr.correo = :correo", {
          correo: auth.correo,
          eliminado: false
        })
        .getOne();
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el usuario.", {
        cause: error
      });
    }

    if (usuario == null) {
      throw new UnauthorizedException("El correo no existe.");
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
      correo: usuario.correo,
      estado: usuario.estado_id
    };

    return {
      status: HttpStatus.ACCEPTED
    }
  }

  async close(res: Response, req: Request) {
    req.session.destroy((err) => {});
    res.clearCookie("vendetta");
    res.clearCookie("eccentric");

    return { status: HttpStatus.OK }
  }
}
