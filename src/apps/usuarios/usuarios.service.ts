import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { CrearUsuarioDto } from "./dto/crear-usuario.dto";
import { ForbiddenException, HttpStatus, Injectable,
InternalServerErrorException } from "@nestjs/common";
import { DataSource } from "typeorm";
import bcryt from "bcrypt";

@Injectable()
export class UsuariosService {
  constructor(private readonly dts: DataSource) {}

  async findAll() {
    const usuarios = await this.dts.getRepository(UsrUsuariosEntity)
      .createQueryBuilder("usr")
      .select(["usr.id", "usr.correo", "usr.estado_id", "fecha_sistema"])
      .where("usr.eliminado = :eliminado", { eliminado: false })
      .getMany();

    return usuarios;
  }

  async create(usuario: CrearUsuarioDto) {
    let usuario_existe = false;

    /** Verificar correo */
    try {
      usuario_existe = await this.dts.getRepository(UsrUsuariosEntity)
        .createQueryBuilder("usr")
        .where("usr.correo = :correo and eliminado = :eliminado", {
          correo: usuario.correo,
          eliminado: false
        })
        .getExists();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al verificar el correo", {
        cause: error
      });
    }

    if (usuario_existe) {
      throw new ForbiddenException("Este correo ya existe");
    }

    return this.dts.transaction(async (transaction) => {
      try {
        await transaction.save(UsrUsuariosEntity, {
          correo: usuario.correo.trim(),
          password: bcryt.hashSync(usuario.password, 10),
          estado_id: 1 // Activo
        });

        return { status: HttpStatus.CREATED };
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al guardar el usuario", {
          cause: error
        });
      }
    });
  }
}
