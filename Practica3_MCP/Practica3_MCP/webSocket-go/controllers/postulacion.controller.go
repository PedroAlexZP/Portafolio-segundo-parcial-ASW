package controllers

import (
	"encoding/json"
	"net/http"
	"time"
	"websocket/main/models"

	"github.com/google/uuid"
)

var Postulaciones = []models.PostulacionResp{}

func CreatePostulacion(w http.ResponseWriter, r *http.Request) {
	var p models.PostulacionResp
	json.NewDecoder(r.Body).Decode(&p)
	p.ID = uuid.New().String()
	p.Fecha = time.Now()
	p.Estado = "pendiente"
	Postulaciones = append(Postulaciones, p)
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(p)
}

func ListPostulaciones(w http.ResponseWriter, r *http.Request) {
	json.NewEncoder(w).Encode(Postulaciones)
}
