import { useEffect, useRef, useState } from "react";

interface WSMessage {
  event: string;
  id_postulacion?: string;
  id_usuario?: string;
  data?: any;
}

export const useWebSocket = (url: string) => {
  const [messages, setMessages] = useState<WSMessage[]>([]);
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<number | null>(null);
  const isManualClose = useRef(false);

  useEffect(() => {
    const connect = () => {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) return;

      const socket = new WebSocket(url);
      ws.current = socket;

      socket.onopen = () => {
        console.log("[WS] Conectado");
      };

      socket.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          setMessages((prev) => [...prev, msg]);
        } catch (err) {
          console.error("WS parse error:", err);
        }
      };

      socket.onclose = () => {
        console.warn("[WS] Cerrado");

        if (!isManualClose.current) {
          reconnectTimeout.current = window.setTimeout(connect, 2000);
        }
      };

      socket.onerror = (err) => {
        console.error("[WS] Error:", err);
      };
    };

    connect();

    return () => {
      isManualClose.current = true;

      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }

      if (ws.current) {
        ws.current.close(1000, "bye");
      }
    };
  }, [url]);

  const sendMessage = (msg: WSMessage) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(msg));
    } else {
      console.warn("WS no conectado, no se puede enviar.");
    }
  };

  return { messages, sendMessage };
};
