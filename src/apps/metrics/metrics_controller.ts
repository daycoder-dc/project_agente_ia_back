import { Controller, Get, Param } from "@nestjs/common";
import type { statusCaso } from "./metrics_service";
import { MetricsService } from "./metrics_service";

@Controller({ version: "1", path: "metrics" })
export class MetricsController {
  constructor(private readonly service: MetricsService) {}

  @Get("worker/casos/escritos")
  async casos_escritos() {
    return this.service.casos_escritos();
  }

  @Get("worker/casos/escritos/reset")
  async casos_escritos_reset() {
    return this.service.casos_escritos_reset();
  }

  @Get("worker/casos/escritos/set-status/:status")
  async casos_escritos_status(@Param("status") status: statusCaso) {
    return this.service.casos_escritos_status(status);
  }

  @Get("worker/casos/verbales")
  async casos_verbales() {
    return this.service.casos_verbales();
  }

  @Get("worker/casos/verbales/reset")
  async casos_verbales_reset() {
    return this.service.casos_verbales_reset();
  }

  @Get("worker/casos/verbales/set-status/:status")
  async casos_verbales_status(@Param("status") status: statusCaso) {
    return this.service.casos_verbales_status(status);
  }

  @Get("worker/casos/ov")
  async casos_ov() {
    return this.service.casos_ov();
  }

  @Get("worker/casos/ov/reset")
  async casos_ov_reset() {
    return this.service.casos_ov_reset();
  }

  @Get("worker/casos/ov/set-status/:status")
  async casos_ov_status(@Param("status") status: statusCaso) {
    return this.service.casos_ov_status(status);
  }

  @Get("worker/cartas-proyectadas")
  async cartas_proyectadas() {
    return this.service.cartas_proyectadas();
  }
}
