import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { PryProyectosEntity } from "./entity/pry_proyectos.entity";
import { CrearProyectoDto } from "./dto/crear-proyecto.dto";
import { DataSource } from "typeorm";

@Injectable()
export class ProyectosService {
  constructor(private readonly dts: DataSource) {}

  async findAll() {
    try {
      return this.dts.getRepository(PryProyectosEntity)
        .find({ where: { eliminado: false }});
    } catch (error) {
      throw new InternalServerErrorException("Error al consultar los proyectos", {
        cause: error
      })
    }
  }

  async create(proyectos:CrearProyectoDto[]) {
    try {
      const proyecto_existe = async (nombre:string) => {
        return this.dts.getRepository(PryProyectosEntity)
          .existsBy({
            nombre: nombre,
            eliminado: false
          });
      };

      for (const proyecto of proyectos) {
        if (await proyecto_existe(proyecto.nombre)) {
          throw new BadRequestException(`El proyecto ${proyecto.nombre} ya existe`);
        }

        await this.dts.transaction(async (transaction) => {
          return await transaction.save(PryProyectosEntity, {
            nombre: proyecto.nombre
          });
        });
      }

      return {
        message: "¡Proyectos creados exitosamente!"
      }
    } catch (error) {
      throw new InternalServerErrorException("Error al guardar el proyecto", {
        cause: error
      });
    }
  }
}
