import { ForbiddenException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ModModulosEntity } from "./entity/mod_modulos.entity";
import { CrearModulo } from "./dto/crear-modulo";
import { DataSource } from "typeorm";

@Injectable()
export class ModulosService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return await this.dts.getRepository(ModModulosEntity)
        .createQueryBuilder("mod")
        .select(["mod.id", "mod.nombre", "mod.schema", "mod.es_base", "mod.fecha_sistema"])
        .where("mod.eliminado = :eliminado", {
          eliminado: false
        })
        .getMany();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error en la consulta de modulos", {
        cause: error
      });
    }
  }

  async create(modulo: CrearModulo) {
    let modulo_existe = false;

    try {
      modulo_existe = await this.dts.getRepository(ModModulosEntity)
        .createQueryBuilder("mod")
        .where("mod.eliminado = :eliminado and mod.nombre = :nombre", {
          eliminado: false,
          nombre: modulo.nombre
        })
        .getExists()
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al verificar el módulo", {
        cause: error
      });
    }

    if (modulo_existe) {
      throw new ForbiddenException("Este módulo ya existe");
    }

    return this.dts.transaction((transaction) => {
      try {
        return transaction.save(ModModulosEntity, {
          nombre: modulo.nombre,
          schema: modulo.schema,
          es_base: modulo?.es_base
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al guardar el módulo", {
          cause: error
        });
      }
    });
  }
}
