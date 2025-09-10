import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { UsrEstadosEntity } from "./entity/usr_estados.entity";
import { DataSource } from "typeorm";

@Injectable()
export class EstadosUsuarioService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return this.dts.getRepository(UsrEstadosEntity)
        .find({
          where: { eliminado: false },
          order: { id: "ASC"}
        });
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar los estados de usuario", {
        cause: error
      });
    }
  }
}
