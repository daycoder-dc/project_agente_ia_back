import { MetricsAfiniaService } from "./metrics_afinia_service";
import { MetricsAireService } from "./metrics_aire_service";
import { MetricsController } from "./metrics_controller";
import { Global, Module } from "@nestjs/common";

@Global()
@Module({
  controllers: [MetricsController],
  providers: [MetricsAfiniaService, MetricsAireService],
  exports: [MetricsAfiniaService, MetricsAireService]
})
export class MetricsModule {}
