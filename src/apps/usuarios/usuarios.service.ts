import { ForbiddenException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class UsuariosService {
  constructor(private readonly dts: DataSource) {}

  async findAll() {
    try {
      return await this.dts.getRepository(UsrUsuariosEntity)
        .find({
          where: { eliminado: false },
          order: { id: "ASC" }
        });
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error en la consulta de usuarios", {
        cause: error
      });
    }
  }

  async create(usuario: CrearUsuarioDto) {
    const correo_existe = async () => {
      try {
        return await this.dts.getRepository(UsrUsuariosEntity)
          .existsBy({
            correo: usuario.correo,
            eliminado: false
          });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al verificar el correo", {
          cause: error
        });
      }
    }

    if (await correo_existe()) {
      throw new ForbiddenException("Este correo ya existe");
    }

    return this.dts.transaction((transaction) => {
      try {
        return transaction.save(UsrUsuariosEntity, {
          correo: usuario.correo.trim(),
          password: bcryt.hashSync(usuario.password, 10),
          estado_id: 1 // Activo
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al guardar el usuario", {
          cause: error
        });
      }
    });
  }
}
