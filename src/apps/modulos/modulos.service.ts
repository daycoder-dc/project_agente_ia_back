import { BadRequestException, ForbiddenException,
  Injectable, InternalServerErrorException } from "@nestjs/common";
import { ModModulosEntity } from "./entity/mod_modulos.entity";
import { EditarModuloDto } from "./dto/editar-modulo";
import { CrearModuloDto } from "./dto/crear-modulo";
import { DataSource } from "typeorm";

@Injectable()
export class ModulosService {
  constructor(private readonly dts: DataSource) { }

  async findAll() {
    try {
      return await this.dts.getRepository(ModModulosEntity)
        .find({
          where: { eliminado: false },
          order: { id: "ASC" }
        });
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error en la consulta de modulos", {
        cause: error
      });
    }
  }

  async finOne(id: number) {
    try {
      return await this.dts.getRepository(ModModulosEntity)
        .findOneBy({
          eliminado: false,
          id: id
        });
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error en la consulta de modulos", {
        cause: error
      });
    }
  }

  async create(modulo: CrearModuloDto, session: Record<string, any>) {
    const nombre_modulo_existe = async () => {
      try {
        return await this.dts.getRepository(ModModulosEntity)
          .existsBy({
            eliminado: false,
            nombre: modulo.nombre
          });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al verificar el módulo", {
          cause: error
        });
      }
    }

    if (await nombre_modulo_existe()) {
      throw new ForbiddenException("Este módulo ya existe");
    }

    return this.dts.transaction((transaction) => {
      try {
        return transaction.save(ModModulosEntity, {
          nombre: modulo.nombre,
          schema: modulo.schema,
          es_base: modulo?.es_base,
          creado_por: session.usuario.id
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al guardar el módulo", {
          cause: error
        });
      }
    });
  }

  async update(modulo: EditarModuloDto, id: number, session: Record<string, any>) {
    const modulo_existe = async () => {
      try {
        return await this.dts.getRepository(ModModulosEntity)
          .existsBy({
            eliminado: false,
            id: id
          });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al consutar el módulo", {
          cause: error
        });
      }
    }

    if (!await modulo_existe()) {
      throw new BadRequestException("No existe el módulo a actualizar");
    }

    return this.dts.transaction(async (transaction) => {
      try {
        const fecha = new Date();

        return await transaction.update(ModModulosEntity, {
          id: id
        }, {
          nombre: modulo.nombre,
          schema: modulo.schema,
          es_base: modulo.es_base,
          habilitado: modulo.habilitado,
          eliminado: modulo.eliminado,
          editado_por: session.usuario.id,
          fecha_editado: fecha.toISOString()
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al actualizar el rol", {
          cause: error
        })
      }
    });
  }
}
