import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => {
        const modo = configService.get<string>('server.env');

        return {
          type: 'postgres',
          host: configService.get<string>('database.pg.host')!,
          port: configService.get<number>('database.pg.port')!,
          username: configService.get<string>('database.pg.user')!,
          password: configService.get<string>('database.pg.pass'),
          database: configService.get<string>('database.pg.name')!,
          synchronize: configService.get<boolean>("database.pg.sync"),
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
