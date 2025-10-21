import { ThrottlerStorageRedisService } from "@nest-lab/throttler-storage-redis";
import { seconds, ThrottlerModule } from "@nestjs/throttler";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Module } from "@nestjs/common";
import Redis from "ioredis";

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          throttlers: [
            {
              ttl: seconds(configService.get<any>('rate.seconds')),
              limit: configService.get<any>('rate.limit')
            }
          ],
          storage: new ThrottlerStorageRedisService(
            new Redis({
              host: configService.get<any>("database.rd.host"),
              port: configService.get<any>("database.rd.port"),
              password: configService.get<any>("database.rd.pass")
            })
          )
        }
      }
    })
  ],
  exports: [
    ThrottlerModule
  ]
})
export class ThrottlerConfig { }
