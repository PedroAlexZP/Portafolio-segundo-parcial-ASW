package main

import (
	"fmt"
	"log"
	"net/http"
	"websocket/main/routes"
	"websocket/main/websocket"
)

func main() {
	routes.SetupRoutes()
	http.HandleFunc("/ws", websocket.HandleConnections)
	http.HandleFunc("/event", websocket.HandleEvent)

	fmt.Println("Servidor WebSocket corriendo en :8080")
	log.Fatal(http.ListenAndServe(":8080", nil))
}
