import { RateLimitingModule } from './rate-limiting/rate-limiting.module';
import { DatabaseModule } from './database/database.module';
import envSecurity from './env-security/env-security';
import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    ConfigModule.forRoot({ load: [ envSecurity ] }),
    RateLimitingModule,
    DatabaseModule,
  ],
  exports: [
    ConfigModule,
    RateLimitingModule,
    DatabaseModule,
  ]
})
export class ConfigsModule {}
