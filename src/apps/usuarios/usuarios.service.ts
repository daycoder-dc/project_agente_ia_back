import { BadRequestException, HttpException,
  Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { UsrPersonasEntity } from "./entity/usr_personas.entity";
import { EmailsService } from "src/shared/emails/emails.service";
import { EditarUsuarioDto } from "./dto/editar-usuario.dto";
import { OdataService } from "@shared/odata/odata.service";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { ISessionUsuario } from "@app/auth/auth.service";
import { ConfigService } from "@nestjs/config";
import { ODataQueryDto } from "@shared/odata";
import { UserState } from "./usuarios.enum";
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
        .createQueryBuilder("usuario")
        .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .leftJoinAndSelect("persona.rol", "rol", "rol.eliminado = false and rol.habilitado = true")
        .leftJoinAndSelect("persona.proyecto", "proyecto", "proyecto.eliminado = false and proyecto.habilitado = true")
        .leftJoinAndSelect("usuario.estado", "estado")
        .select([
          "usuario.id", "usuario.username","usuario.habilitado", "usuario.eliminado", "usuario.fecha_sistema",
          "persona.id", "persona.nombres", "persona.apellidos", "persona.identificacion",
          "persona.correo", "persona.editado_por", "persona.fecha_editado", "persona.sexo_id",
          "rol.id", "rol.nombre", "proyecto.id", "proyecto.nombre", "estado.id", "estado.nombre"
        ])
        .where("usuario.eliminado = false")
        .getMany();
        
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
        .leftJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .leftJoinAndSelect("persona.rol", "rol", "rol.eliminado = false and rol.habilitado = true")
        .leftJoinAndSelect("persona.proyecto", "proyecto", "proyecto.eliminado = false and proyecto.habilitado = true")
        .leftJoinAndSelect("usuario.estado", "estado")
        .where("usuario.eliminado = false");

      return this.odataService.parseQuery(query, odata).getOne();
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el usuario", {
        cause: error
      });
    }
  }

  async create(usuario: CrearUsuarioDto, session: ISessionUsuario) {
    try {
      const nombres = usuario.nombres.split(" ");
      const apellidos = usuario.apellidos.split(" ");

      const exists_identification = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .innerJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .where("usuario.eliminado = false and usuario.habilitado = true")
        .andWhere("persona.identificacion = :identificacion", { identificacion: usuario.identificacion })
        .getExists();

      if (exists_identification) {
        throw new BadRequestException(`IDENTIFICATION_ALLREADY_EXISTS`);
      }

      const exists_email = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usuario")
        .innerJoinAndSelect("usuario.persona", "persona", "persona.eliminado = false")
        .where("usuario.eliminado = false and usuario.habilitado = true")
        .andWhere("persona.correo = :correo", { correo: usuario.correo })
        .getExists();

      if (exists_email) {
        throw new BadRequestException("EMAIL_ALLREADY_EXISTS");
      }

      let username = ""
        .concat(nombres.at(0)?.substring(0, 1) || "")
        .concat(apellidos.at(0) || "")
        .concat(apellidos.length > 1 ? apellidos.at(-1)?.substring(0, 1) || "" : "")
        .toLowerCase();

      const count = await this.dts.getRepository(UsrUsuariosEntity)
        .countBy({ username: username });

      if (count > 0) {
        username = `${username}${count + 1}`;
      }

      await this.dts.transaction(async (transaction) => {
        const usr_usuario = await transaction.save(UsrUsuariosEntity, {
          estado_id: UserState.ACTIVO,
          username: username,
          password: bcryt.hashSync(usuario.identificacion, 10),
        });

        await transaction.save(UsrPersonasEntity, {
          usuario_id: usr_usuario.id,
          nombres: usuario.nombres,
          apellidos: usuario.apellidos,
          identificacion: usuario.identificacion,
          correo: usuario.correo,
          rol_id: usuario?.rol_id,
          proyecto_id: usuario?.proyecto_id,
          area_id: usuario.area_id,
          sexo_id: usuario?.sexo_id,
          creado_por: session.data?.id
        });
      });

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
        message: "SUCCESSFULL_CREATED_USER"
      }
    }
    catch (httpError) {
      if (httpError instanceof HttpException) {
        throw new HttpException(httpError.message, httpError.getStatus(), {
          cause: httpError.cause
        })
      }

      throw new InternalServerErrorException("INTERNAL_SERVER_ERROR", {
        cause: httpError
      });
    }
  }

  async update(usuario: EditarUsuarioDto, id: number, session: ISessionUsuario) {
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
          area_id: usuario.area_id,
          correo: usuario?.correo,
          sexo_id: usuario?.sexo_id,
          eliminado: usuario?.eliminado,
          editado_por: session.data?.id,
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
