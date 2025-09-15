import { PryProyectosEntity } from "./entity/pry_proyectos.entity";
import { ProyectosController } from "./proyectos.controllers";
import { ProyectosService } from "./proyectos.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PryProyectosEntity
    ])
  ],
  controllers: [ ProyectosController ],
  providers: [ ProyectosService ],
  exports: [ ProyectosService ]
})
export class ProyectosModule {}
