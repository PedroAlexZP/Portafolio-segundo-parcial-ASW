package websocket

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"time"

	"websocket/main/models"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type WSClient struct {
	Conn *websocket.Conn
}

var clients = make(map[*WSClient]bool)
var mutex = sync.Mutex{}

//MANEJO DE CONEXIONES

func HandleConnections(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		fmt.Println("Error al conectar:", err)
		return
	}

	conn.SetReadDeadline(time.Time{})

	client := &WSClient{Conn: conn}

	mutex.Lock()
	clients[client] = true
	mutex.Unlock()

	fmt.Printf("Nuevo cliente conectado — Total: %d\n", len(clients))

	// escuchar mensajes en goroutine
	go readMessages(client)
}

//LECTURA DE MENSAJES DESDE CLIENTE

func readMessages(client *WSClient) {
	conn := client.Conn

	for {
		var msg models.WSMessage

		err := conn.ReadJSON(&msg)
		if err != nil {

			// desconexión normal
			if websocket.IsCloseError(err,
				websocket.CloseGoingAway,
				websocket.CloseAbnormalClosure,
				websocket.CloseNormalClosure) {

				fmt.Println("Cliente cerró la conexión.")
			} else {
				fmt.Println("Error leyendo mensaje:", err)
			}

			// eliminar cliente
			mutex.Lock()
			delete(clients, client)
			mutex.Unlock()

			conn.Close()
			fmt.Printf("Cliente desconectado — Total: %d\n", len(clients))
			return
		}

		// LOG del mensaje recibido
		fmt.Printf("[WS] Mensaje recibido: %+v\n", msg)

		handleMessage(msg)
	}
}

//	PROCESAR MENSAJES

func handleMessage(msg models.WSMessage) {

	fmt.Printf("[WS] Procesando evento: %s\n", msg.Event)

	switch msg.Event {

	case "POSTULAR":
		usuarioNombre, ok := msg.Data["usuario_nombre"].(string)
		if !ok {
			fmt.Println("usuario_nombre inválido")
			return
		}

		usuarioCorreo, ok := msg.Data["usuario_correo"].(string)
		if !ok {
			fmt.Println("usuario_correo inválido")
			return
		}

		vacanteDescripcion, ok := msg.Data["vacante_descripcion"].(string)
		if !ok {
			fmt.Println("vacante_descripcion inválido")
			return
		}

		idPostulacion, _ := msg.Data["id_postulacion"].(string)

		fmt.Printf("Nueva postulación:\n")
		fmt.Printf("    Usuario: %s (%s)\n", usuarioNombre, usuarioCorreo)
		fmt.Printf("    Vacante: %s\n", vacanteDescripcion)
		fmt.Printf("    ID: %s\n", idPostulacion)

		postulacion := models.PostulacionResp{
			ID: idPostulacion,
			Usuario: struct {
				Nombre string `json:"nombre"`
				Correo string `json:"correo"`
			}{
				Nombre: usuarioNombre,
				Correo: usuarioCorreo,
			},
			Vacante: struct {
				Descripcion string `json:"descripcion"`
			}{
				Descripcion: vacanteDescripcion,
			},
			Estado: "pendiente",
			Fecha:  time.Now(),
		}

		broadcastPostulacion(postulacion)
	}
}

//ENVIAR POSTULACIÓN A TODOS LOS CLIENTES

func broadcastPostulacion(p models.PostulacionResp) {
	mutex.Lock()
	defer mutex.Unlock()

	fmt.Printf("Enviando postulación a %d clientes...\n", len(clients))

	for client := range clients {

		err := client.Conn.WriteJSON(struct {
			Event string                 `json:"event"`
			Data  models.PostulacionResp `json:"data"`
		}{
			Event: "NUEVA_POSTULACION",
			Data:  p,
		})

		if err != nil {
			fmt.Println("Error enviando mensaje:", err)
			client.Conn.Close()
			delete(clients, client)
		}
	}
}

//EVENTOS HTTP → WS (Aceptar / Rechazar)

type Event struct {
	Evento string      `json:"evento"`
	Data   interface{} `json:"data"`
}

func HandleEvent(w http.ResponseWriter, r *http.Request) {
	var ev Event

	if err := json.NewDecoder(r.Body).Decode(&ev); err != nil {
		http.Error(w, "Error al decodificar evento", http.StatusBadRequest)
		return
	}

	// Logs PRO
	fmt.Printf("[HTTP->WS] Evento recibido: %s\n", ev.Evento)
	fmt.Printf("[HTTP->WS] Data: %+v\n", ev.Data)
	fmt.Printf("[HTTP->WS] Enviando a %d clientes WS...\n", len(clients))

	msg, _ := json.Marshal(ev)
	broadcastRaw(msg)

	w.Write([]byte("Evento recibido y transmitido"))
}

func broadcastRaw(message []byte) {
	mutex.Lock()
	defer mutex.Unlock()

	for client := range clients {
		err := client.Conn.WriteMessage(websocket.TextMessage, message)
		if err != nil {
			fmt.Println("Error enviando evento:", err)
			client.Conn.Close()
			delete(clients, client)
		}
	}
}
