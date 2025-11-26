import { MetricsService } from "./metrics_service";
import { Controller, Get } from "@nestjs/common";

@Controller({ version: "1", path: "metrics" })
export class MetricsController {
  constructor(private readonly service: MetricsService) {}

  @Get("worker/casos/escritos")
  async casos_escritos() {
    return this.service.casos_escritos();
  }

  @Get("worker/casos/verbales")
  async casos_verbales() {
    return this.service.casos_verbales();
  }

  @Get("worker/casos/ov")
  async casos_ov() {
    return this.service.casos_ov();
  }

  @Get("worker/cartas-proyectadas")
  async cartas_proyectadas() {
    return this.service.cartas_proyectadas()
  }
}
