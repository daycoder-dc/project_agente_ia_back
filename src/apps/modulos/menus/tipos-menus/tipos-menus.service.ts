import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { MenTiposEntity } from "./entity/men_tipos.entity";
import { DataSource } from "typeorm";

@Injectable()
export class TiposMenusService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return await this.dts.getRepository(MenTiposEntity)
        .createQueryBuilder("mt")
        .select(["mt.id", "mt.nombre"])
        .where("mt.eliminado = :eliminado", {
          eliminado: false
        })
        .getMany()
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los tipos de menus", {
        cause: error
      });
    }
  }
}
