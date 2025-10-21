import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => {
        const modo = configService.get<any>('server.env');

        return {
          type: 'postgres',
          host: configService.get<any>('database.pg.host'),
          port: configService.get<any>('database.pg.port'),
          username: configService.get<any>('database.pg.user'),
          password: configService.get<any>('database.pg.pass'),
          database: configService.get<any>('database.pg.name'),
          synchronize: configService.get<any>("database.pg.sync"),
          logging: modo == "dev",
          logger: "file",
          autoLoadEntities: true,
          ssl: {
            rejectUnauthorized: false
          }
        }
      }
    })
  ],
  exports: [ TypeOrmModule ]
})
export class DatabaseConfig {}
