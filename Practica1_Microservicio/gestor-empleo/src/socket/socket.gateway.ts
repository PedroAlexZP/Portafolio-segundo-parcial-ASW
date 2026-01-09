// src/socket/socket.gateway.ts
import { WebSocketGateway, SubscribeMessage, MessageBody, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ path: '/ws' }) 
export class SocketGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('message')
  handleMessage(@MessageBody() data: any) {
    console.log('Mensaje recibido del cliente:', data);
    // puedes hacer broadcast
    this.server.emit('message', data);
    return { evento: 'ok' };
  }

  // función para enviar eventos desde el backend
  emitirEvento(evento: string, data: any) {
    this.server.emit(evento, data);
  }
}
