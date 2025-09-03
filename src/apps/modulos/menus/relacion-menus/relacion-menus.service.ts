import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { CrearRelacionMenu } from "./dto/crear-relacion-menu";
import { DataSource } from "typeorm";

@Injectable()
export class RelacionMenusService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return await this.dts.getRepository(MenRelacionesEntity)
        .createQueryBuilder("mr")
        .select(["mr.id", "mr.padre_menu_id", "mr.hijo_menu_id"])
        .where("mr.eliminado = :eliminado", {
          eliminado: false
        })
        .getMany()
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error en la consulta de relaciones de menus", {
        cause: error
      });
    }
  }

  async create(relacion: CrearRelacionMenu) {
    return this.dts.transaction((transaction) => {
      try {
        return transaction.save(MenRelacionesEntity, {
          padre_menu_id: relacion.padre_menu_id,
          hijo_menu_id: relacion.hijo_menu_id
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error en el insert de relaciones de menú", {
          cause: error
        });
      }
    });
  }
}
