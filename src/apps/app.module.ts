import { EventsGatewayModule } from '@shared/events-gateway/events-gateway.module';
import { DocProcessModule } from '@jobs/doc_process/doc_process.module';
import { PqrProcessModule } from '@jobs/pqr_process/pqr_process.module';
import { UbicacionesModule } from './ubicaciones/ubicaciones.module';
import { ProyectosModule } from './proyectos/proyectos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { JwtAuthGaurd } from 'src/guards/jwt-auth.guard';
import { BandejaModule } from './bandeja/bandeja.module';
import { MenMenusModule } from './menus/menus.modules';
import { ThrottlerConfig } from '@config/throttler';
import { ThrottlerGuard } from '@nestjs/throttler';
import { RolesModule } from './roles/roles.module';
import { JwtStrategy } from '@config/jwt-strategy';
import { JwtTokenConfig } from '@config/jwt-token';
import { DatabaseConfig } from '@config/database';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import environment from '@config/environment';
import { PinoConfig } from '@config/logger';
import { APP_GUARD } from '@nestjs/core';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    ConfigModule.forRoot({ load: [environment]}),
    ThrottlerConfig,
    DatabaseConfig,
    JwtTokenConfig,
    PinoConfig,
    UbicacionesModule,
    UsuariosModule,
    MenMenusModule,
    RolesModule,
    AuthModule,
    ProyectosModule,
    BandejaModule,
    PqrProcessModule,
    DocProcessModule
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGaurd },
    JwtStrategy,
    EventsGatewayModule
  ]
})
export class AppModule { }
