import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrSexoEntity } from "./entity/usr_sexo.entity";
import { DataSource } from "typeorm";

@Injectable()
export class SexoUsuarioService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return this.dts.getRepository(UsrSexoEntity)
        .find({
          where: { eliminado: false },
          order: { id: "ASC" }
        });
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar el sexo de usuario", {
        cause: error
      });
    }
  }
}
