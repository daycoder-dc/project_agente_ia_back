import { seconds, ThrottlerModule } from "@nestjs/throttler";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [ ConfigModule ],
      inject: [ ConfigService ],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: seconds(configService.get('rate.seconds')!),
            limit: configService.get('rate.limit')!
          }
        ]
      })
    })
  ],
  exports: [ ThrottlerModule ]
})
export class RateLimitingModule {}
