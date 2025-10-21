import { WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server } from "socket.io";

@WebSocketGateway({ namespace: "events", cors: { origin: "*" } })
export class EventsGatewaySocket {
  @WebSocketServer()
  server: Server;
}
