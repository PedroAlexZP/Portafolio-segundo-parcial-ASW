package models

import "time"

type PostulacionResp struct {
	ID      string `json:"id_postulacion"`
	Usuario struct {
		Nombre string `json:"nombre"`
		Correo string `json:"correo"`
	} `json:"usuario"`
	Vacante struct {
		Descripcion string `json:"descripcion"`
	} `json:"vacante"`
	Estado string    `json:"estado_postulacion"`
	Fecha  time.Time `json:"fecha_postulacion"`
}
