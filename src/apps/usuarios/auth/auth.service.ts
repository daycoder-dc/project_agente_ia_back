import { UsrUsuariosEntity } from "@app/usuarios/entity/usr_usuarios.entity";
import { AuthUsuarioDto } from "./dto/auth-usuario.dto";
import { HttpStatus, Injectable, InternalServerErrorException,
  UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request, Response } from "express";
import { JwtService } from "@nestjs/jwt";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class AuthService {
  constructor (
    private readonly dts: DataSource,
    private readonly jwt: JwtService,
    private readonly configService: ConfigService
  ) {}

  async findOne(auth: AuthUsuarioDto, res: Response) {
    let usuario: UsrUsuariosEntity | null;

    try {
      usuario = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usr")
        .select("usr.password")
        .where("usr.correo = :correo and eliminado = :eliminado", {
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

    res.cookie("vendetta", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax"
    });

    res.cookie("rubbing", "", {
      maxAge: 0
    });

    return {
      status: HttpStatus.ACCEPTED
    }
  }

  async close(res: Response) {
    res.cookie("vendetta", "", {
      maxAge: 0
    });

    return { status: HttpStatus.OK }
  }
}
