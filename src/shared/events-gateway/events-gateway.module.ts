import { EventsGatewaySocket } from "./events-gateway";
import { Module } from "@nestjs/common";

@Module({
  providers: [
    EventsGatewaySocket
  ],
  exports: [
    EventsGatewaySocket
  ]
})
export class EventsGatewayModule {}
