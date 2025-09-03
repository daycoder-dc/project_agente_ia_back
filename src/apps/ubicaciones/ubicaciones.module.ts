import { UbcUbicacionesEntity } from "./entity/ubc_ubicaciones.entity";
import { UbcRelacionesEntity } from "./entity/ubc_relaciones.entity";
import { UbcTiposEntity } from "./entity/ubc_tipos.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UbcTiposEntity,
      UbcUbicacionesEntity,
      UbcRelacionesEntity,
    ])
  ]
})
export class UbicacionesModule {}
