from __future__ import annotations
from datetime import datetime
from typing import List, Optional
from uuid import UUID
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Usuario(Base):
    __tablename__ = "usuario"

    id_usuario: Mapped[UUID] = mapped_column(UUID(as_uuid=True), primary_key=True)
    nombre: Mapped[str] = mapped_column(String)
    edad: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    correo: Mapped[str] = mapped_column(String)
    password: Mapped[str] = mapped_column(String)
    rol: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relaciones simplificadas - solo las que tienen FK explícitas
    # Quitamos las relaciones que causan problemas hasta resolver la conectividad básica


class CategoriaTrabajo(Base):
    __tablename__ = "categoria_trabajo"

    id: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    nombre: Mapped[str] = mapped_column(String)
    descripcion: Mapped[str] = mapped_column(String)

    # Relaciones quitadas temporalmente para simplificar


class HojaVida(Base):
    __tablename__ = "hoja_vida"

    id_hojaVida: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    usuario_id: Mapped[str] = mapped_column(String)  # Sin restricción FK en DDL real
    experiencia: Mapped[str] = mapped_column(String)
    descripcion: Mapped[str] = mapped_column(String)
    habilidades: Mapped[str] = mapped_column(String)
    categoria_trabajo_id: Mapped[str] = mapped_column(String)  # Simplificado sin FK

    # Relaciones quitadas temporalmente para resolver conectividad básica


class Vacante(Base):
    __tablename__ = "vacante"

    id_vacante: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    descripcion: Mapped[str] = mapped_column(Text)
    profesional: Mapped[bool] = mapped_column(Boolean, default=False)
    usuario_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK
    hoja_vida_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK
    categoriaId: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK

    # Relaciones quitadas temporalmente


class Contrato(Base):
    __tablename__ = "contrato"

    id_contrato: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    fecha_inicio: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    fecha_final: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    # Relaciones quitadas temporalmente


class Postulacion(Base):
    __tablename__ = "postulacion"

    id_postulacion: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    estado_postulacion: Mapped[str] = mapped_column(String)
    vacante_id: Mapped[str] = mapped_column(String)  # Simplificado sin FK
    usuario_id: Mapped[str] = mapped_column(String)  # Simplificado sin FK
    contratoIdContrato: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK

    # Relaciones quitadas temporalmente


class Servicio(Base):
    __tablename__ = "servicio"

    id_servicio: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100))
    estadoServicio: Mapped[str] = mapped_column(String(50))
    cliente_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK
    trabajador_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK

    # Relaciones quitadas temporalmente


class Negociacion(Base):
    __tablename__ = "negociacion"

    idNegociacion: Mapped[str] = mapped_column(UUID(as_uuid=False), primary_key=True)
    diaTrabajo: Mapped[str] = mapped_column(Text)
    horario: Mapped[str] = mapped_column(Text)
    monto: Mapped[str] = mapped_column(Text)
    ubicacion: Mapped[str] = mapped_column(Text)
    servicioIdServicio: Mapped[Optional[str]] = mapped_column(String, nullable=True)  # Simplificado sin FK

    # Relaciones quitadas temporalmente
