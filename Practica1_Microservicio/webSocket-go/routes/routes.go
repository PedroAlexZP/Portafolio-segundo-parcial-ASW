package routes

import (
	"net/http"
	"websocket/main/controllers"
)

func SetupRoutes() {
	http.HandleFunc("/postulaciones", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case "GET":
			controllers.ListPostulaciones(w, r)
		case "POST":
			controllers.CreatePostulacion(w, r)
		}
	})
}
