import { EmpEmpresasEntity } from "./entity/emp_empresas.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EmpEmpresasEntity
    ])
  ]
})
export class EmpEmpresasModule {}
