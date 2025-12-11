import { MetricsAfiniaService } from "./metrics_afinia_service";
import { MetricsAireService } from "./metrics_aire_service";
import type { statusCaso } from "./metrics_afinia_service";
import { Controller, Get, Param } from "@nestjs/common";

@Controller({ version: "1", path: "metrics" })
export class MetricsController {
  constructor(
    private readonly afinia: MetricsAfiniaService,
    private readonly aire: MetricsAireService
  ) {}

  @Get("afinia/worker/casos/escritos")
  async afinia_casos_escritos() {
    return this.afinia.casos_escritos();
  }

  @Get("afinia/worker/casos/escritos/reset")
  async afinia_casos_escritos_reset() {
    return this.afinia.casos_escritos_reset();
  }

  @Get("afinia/worker/casos/escritos/set-status/:status")
  async afinia_casos_escritos_status(@Param("status") status: statusCaso) {
    return this.afinia.casos_escritos_status(status);
  }

  @Get("afinia/worker/casos/verbales")
  async afinia_casos_verbales() {
    return this.afinia.casos_verbales();
  }

  @Get("afinia/worker/casos/verbales/reset")
  async afinia_casos_verbales_reset() {
    return this.afinia.casos_verbales_reset();
  }

  @Get("afinia/worker/casos/verbales/set-status/:status")
  async afinia_casos_verbales_status(@Param("status") status: statusCaso) {
    return this.afinia.casos_verbales_status(status);
  }

  @Get("afinia/worker/casos/ov")
  async afinia_casos_ov() {
    return this.afinia.casos_ov();
  }

  @Get("afinia/worker/casos/ov/reset")
  async afinia_casos_ov_reset() {
    return this.afinia.casos_ov_reset();
  }

  @Get("afinia/worker/casos/ov/set-status/:status")
  async afinia_casos_ov_status(@Param("status") status: statusCaso) {
    return this.afinia.casos_ov_status(status);
  }

  @Get("afinia/worker/cartas-proyectadas")
  async afinia_cartas_proyectadas() {
    return this.afinia.cartas_proyectadas();
  }

  // ========================================================================

  @Get("aire/worker/casos/escritos")
  async aire_casos_escritos() {
    return this.aire.casos_escritos();
  }

    @Get("aire/worker/casos/escritos/reset")
  async aire_casos_escritos_reset() {
    return this.aire.casos_escritos_reset();
  }

  @Get("aire/worker/casos/escritos/set-status/:status")
  async aire_casos_escritos_status(@Param("status") status: statusCaso) {
    return this.aire.casos_escritos_status(status);
  }

  @Get("aire/worker/casos/verbales")
  async aire_casos_verbales() {
    return this.aire.casos_verbales();
  }

  @Get("aire/worker/casos/verbales/reset")
  async aire_casos_verbales_reset() {
    return this.aire.casos_verbales_reset();
  }

  @Get("aire/worker/casos/verbales/set-status/:status")
  async aire_casos_verbales_status(@Param("status") status: statusCaso) {
    return this.aire.casos_verbales_status(status);
  }

  @Get("aire/worker/casos/ov")
  async aire_casos_ov() {
    return this.aire.casos_ov();
  }

  @Get("aire/worker/casos/ov/reset")
  async aire_casos_ov_reset() {
    return this.aire.casos_ov_reset();
  }

  @Get("aire/worker/casos/ov/set-status/:status")
  async aire_casos_ov_status(@Param("status") status: statusCaso) {
    return this.aire.casos_ov_status(status);
  }

  @Get("aire/worker/cartas-proyectadas")
  async aire_cartas_proyectadas() {
    return this.aire.cartas_proyectadas();
  }
}
