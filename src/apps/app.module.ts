import { UbicacionesModule } from './ubicaciones/ubicaciones.module';
import { JwtStrategy } from '@config/jwt-strategy/jwt-strategy';
import { EmpEmpresasModule } from './empresas/empresas.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ModulosModule } from './modulos/modulos.module';
import { JwtAuthGaurd } from 'src/guards/jwt-auth.guard';
import { ConfigsModule } from '@config/configs.module';
import { ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    ConfigsModule,
    UbicacionesModule,
    UsuariosModule,
    EmpEmpresasModule,
    ModulosModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGaurd },
    JwtStrategy
  ]
})
export class AppModule {}
