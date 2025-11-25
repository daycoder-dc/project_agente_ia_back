import { MetricsController } from "./metrics_controller";
import { MetricsService } from "./metrics_service";
import { Global, Module } from "@nestjs/common";

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsService],
  exports: [MetricsService]
})
export class MetricsModule {}
