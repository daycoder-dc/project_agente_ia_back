import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { MenTiposEntity } from "./entity/men_tipos.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MenTiposEntity,
      MenMenusEntity,
      MenRelacionesEntity,
    ])
  ]
})
export class MenMenusModule {}
