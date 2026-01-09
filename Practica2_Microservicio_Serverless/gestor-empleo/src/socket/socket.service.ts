import { Injectable } from '@nestjs/common';
import fetch from 'node-fetch';

@Injectable()
export class SocketService {
    private readonly websocketServerUrl = 'http://localhost:8080/event';

    async enviarEvento(evento: string, data: any) {
        try {
        const res = await fetch(this.websocketServerUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ evento: "NUEVA_POSTULACION", data }),
        });
        console.log(`[SOCKET] Evento enviado: ${evento}`);
        } catch (error) {
            console.error('❌ Error enviando evento al servidor WebSocket:', error);
        }
    }
}
