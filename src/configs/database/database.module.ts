import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('database.host')!,
        port: configService.get('database.port')!,
        username: configService.get('database.username')!,
        password: configService.get('database.password'),
        database: configService.get('database.name')!,
        synchronize: (
          configService.get('env') == 'dev' ?
          configService.get<boolean>("database.sync") : false
        ),
        logging: (
          configService.get("env") == "dev" &&
          configService.get("database.sync") == true ? true : false
        ),
        logger: "simple-console",
        autoLoadEntities: true,
        schema: 'public',
      })
    })
  ],
  exports: [ TypeOrmModule ]
})
export class DatabaseModule {}
