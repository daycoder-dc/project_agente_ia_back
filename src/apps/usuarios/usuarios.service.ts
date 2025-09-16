import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { UsrPersonasEntity } from "./entity/usr_personas.entity";
import { EmailsService } from "@config/emails/emails.service";
import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class UsuariosService {
  constructor(
    private readonly dts: DataSource,
    private readonly emailService: EmailsService
  ) { }

  async findAll() {
    try {
      return await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("u")
        .leftJoinAndSelect("u.persona", "pr")
        .leftJoinAndSelect("pr.rol", "rl")
        .leftJoinAndSelect("pr.proyecto", "py")
        .leftJoinAndSelect("u.estado", "es")
        .select([
          "u.id", "u.username", "u.actualiza_password", "u.actualiza_usuario",
          "u.habilitado", "u.eliminado", "u.fecha_sistema"
        ])
        .addSelect([
          "pr.id", "pr.nombres", "pr.apellidos", "pr.identificacion",
          "pr.correo", "pr.editado_por", "pr.fecha_editado", "pr.sexo_id"
        ])
        .addSelect(["rl.id", "rl.nombre"])
        .addSelect(["py.id", "py.nombre"])
        .addSelect(["es.id", "es.nombre"])
        .where("u.eliminado = :eliminado", {
          eliminado: false
        })
        .andWhere( "pr.eliminado = :eliminado", {
          eliminado: false
        })
        .andWhere("rl.eliminado = :eliminado and rl.habilitado = :habilitado", {
          eliminado: false,
          habilitado: true,
        })
        .andWhere("py.eliminado = :eliminado and py.habilitado = :habilitado", {
          eliminado: false,
          habilitado: true
        })
        .getMany()
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException("Ocurrio un error en la consulta de usuarios", {
        cause: error
      });
    }
  }

  async finOne(id: number) {
    try {
      return await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("u")
        .leftJoinAndSelect("u.persona", "pr")
        .leftJoinAndSelect("pr.rol", "rl")
        .leftJoinAndSelect("pr.proyecto", "py")
        .leftJoinAndSelect("u.estado", "es")
        .select([
          "u.id", "u.username", "u.actualiza_password", "u.actualiza_usuario",
          "u.habilitado", "u.eliminado", "u.fecha_sistema"
        ])
        .addSelect([
          "pr.id", "pr.nombres", "pr.apellidos", "pr.identificacion",
          "pr.correo", "pr.editado_por", "pr.fecha_editado", "pr.sexo_id"
        ])
        .addSelect(["rl.id", "rl.nombre"])
        .addSelect(["py.id", "py.nombre"])
        .addSelect(["es.id", "es.nombre"])
        .where("u.eliminado = :eliminado and u.id = :id", {
          eliminado: false,
          id: id
        })
        .andWhere( "pr.eliminado = :eliminado", {
          eliminado: false
        })
        .andWhere("rl.eliminado = :eliminado and rl.habilitado = :habilitado", {
          eliminado: false,
          habilitado: true,
        })
        .andWhere("py.eliminado = :eliminado and py.habilitado = :habilitado", {
          eliminado: false,
          habilitado: true
        })
        .getOne();
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el usuario", {
        cause: error
      });
    }
  }

  async create(usuario: CrearUsuarioDto, session: Record<string, any>) {
    try {
      const nombres = usuario.nombres.split(" ");
      const apellidos = usuario.apellidos.split(" ");

      let username = ""
        .concat(nombres.at(0)?.substring(0, 1) || "")
        .concat(apellidos.at(0) || "")
        .concat(apellidos.length > 1 ? apellidos.at(-1)?.substring(0, 1) || "" : "")
        .toLowerCase();

      const username_count = async () => {
        try {
          return await this.dts.getRepository(UsrUsuariosEntity)
            .countBy({ username: username });
        } catch (error) {
          throw new InternalServerErrorException("Error al verificar el usuario", {
            cause: error
          });
        }
      }

      const count = await username_count();

      if (count > 0) {
        username = `${username}${count + 1}`;
      }

      await this.dts.transaction(async (transaction) => {
        const usr_usuario = await transaction.save(UsrUsuariosEntity, {
          estado_id: 1, // Activo
          username: username,
          password: bcryt.hashSync(usuario.identificacion, 10),
        });

        await transaction.save(UsrPersonasEntity, {
          usuario_id: usr_usuario.id,
          nombres: usuario.nombres,
          apellidos: usuario.apellidos,
          identificacion: usuario.identificacion,
          correo: usuario.correo,
          rol_id: usuario.rol_id,
          proyecto_id: usuario.proyecto_id,
          sexo_id: usuario.sexo_id,
          creado_por: session.usuario?.id
        });
      });

      return {
        message: "¡Usuario creado exitosamente!"
      }
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al guardar el usuario", {
        cause: error
      });
    }
  }

  async update(usuario: EditarUsuarioDto, id: number, session: Record<string, any>) {
    const usuario_existe = async () => {
      try {
        return await this.dts.getRepository(UsrUsuariosEntity)
          .existsBy({
            id: id,
            eliminado: false
          });
      } catch (error) {
        throw new InternalServerErrorException("Error al consultar el usuario", {
          cause: error
        });
      }
    }

    if (!await usuario_existe()) {
      throw new BadRequestException(`No se encontró el usuairo con el Id: ${id}`);
    }

    return this.dts.transaction(async (transaction) => {
      try {
        const fecha_editado = new Date();

        const dt_usuario = {
          estado_id: usuario?.estado_id,
          habilitado: usuario?.habilitado,
          eliminado: usuario?.eliminado
        };

        if (Object.values(dt_usuario).some(it => it != undefined)) {
          await transaction.update(UsrUsuariosEntity, {
            id: id
          }, dt_usuario);
        }

        const dt_persona = {
          nombres: usuario?.nombres,
          apellidos: usuario?.apellidos,
          identificacion: usuario?.identificacion,
          rol_id: usuario?.rol_id,
          proyecto_id: usuario?.proyecto_id,
          sexo_id: usuario?.sexo_id,
          eliminado: usuario?.eliminado,
          editado_por: session.usuario?.id,
          fecha_editado: fecha_editado.toISOString()
        }

        if (Object.values(dt_persona).some(it => it != undefined)) {
          await transaction.update(UsrPersonasEntity, {
            usuario_id: id
          }, dt_persona);
        }

        return {
          message: "¡Usuario editado exitosamente!"
        };
      } catch (error) {
        console.error(error);
        throw new InternalServerErrorException("Error al actualizar el usuario", {
          cause: error
        })
      }
    });
  }

  async testEmail() {
    try {
      const response = await this.emailService.sendMail({
        to: "cdairo2204@gmail.com",
        subject: "Hello ✔️",
        text: "Hola mundo!"
      });

      return response;
    } catch (error) {
      throw new InternalServerErrorException("Error al enviar el correo", {
        cause: error
      });
    }
  }
}
