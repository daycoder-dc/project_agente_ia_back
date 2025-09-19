import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { UsrPersonasEntity } from "./entity/usr_personas.entity";
import { EmailsService } from "src/shared/emails/emails.service";
import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { OdataService } from "@shared/odata/odata.service";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { ConfigService } from "@nestjs/config";
import { ODataQueryDto } from "@shared/odata";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class UsuariosService {
  constructor(
    private readonly dts: DataSource,
    private readonly emailService: EmailsService,
    private readonly odataService: OdataService,
    private readonly configsService: ConfigService,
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
        .where("u.eliminado = false")
        .andWhere("pr.eliminado = false")
        .andWhere("rl.eliminado = false and rl.habilitado = true")
        .andWhere("py.eliminado = false and py.habilitado = true")
        .getMany()
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException("Ocurrio un error en la consulta de usuarios", {
        cause: error
      });
    }
  }

  async findOne(odata: ODataQueryDto) {
    try {
      const query = this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .leftJoinAndSelect("usuario.persona", "persona")
        .leftJoinAndSelect("persona.rol", "rol")
        .leftJoinAndSelect("persona.proyecto", "proyecto")
        .leftJoinAndSelect("usuario.estado", "estado")
        // .select([
        //   $.id, $.username, $.actualiza_password, $.actualiza_usuario,
        //   "usuario.habilitado", "usuario.eliminado", "usuario.fecha_sistema",
        //   "persona.id", "persona.nombres", "persona.apellidos", "persona.identificacion",
        //   "persona.correo", "persona.editado_por", "persona.fecha_editado", "persona.sexo_id",
        //   "rol.id", "rol.nombre",
        //   "proyecto.id", "proyecto.nombre",
        //   "estado.id", "estado.nombre"
        // ])
        .where("usuario.eliminado = false ")
        .andWhere("persona.eliminado = false")
        .andWhere("proyecto.eliminado = false and proyecto.habilitado = true");

      return this.odataService.parseQuery(query, odata).getOne();
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el usuario", {
        cause: error
      });
    }
  }

  async create(usuario: CrearUsuarioDto, session: Record<string, any>) {
    const nombres = usuario.nombres.split(" ");
    const apellidos = usuario.apellidos.split(" ");

    const users_identificacion = await this.dts.getRepository(UsrUsuariosEntity)
      .find({
        relations: {
          persona: true
        },
        where: {
          habilitado: true,
          eliminado: false,
          persona: {
            identificacion: usuario.identificacion
          }
        }
      });

    if (users_identificacion.length > 0) {
      throw new ForbiddenException(`Ya existe un usuario con este misma identificación: ${usuario.identificacion}`);
    }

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

    try {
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
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al guardar el usuario", {
        cause: error
      });
    }

    this.emailService.sendMail({
      to: usuario.correo,
      subject: "Credenciales de acceso a la plataforma Agente IA",
      template: {
        name: "credentials",
        local: {
          nombre_usuario: usuario.nombres.split(" ").at(0),
          usuario: username,
          password: usuario.identificacion,
          url: this.configsService.get<string>("cors.origin")
        }
      }
    });

    return {
      message: "¡Usuario creado exitosamente!"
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
          correo: usuario?.correo,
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
}
