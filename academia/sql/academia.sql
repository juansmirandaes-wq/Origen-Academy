-- Script para crear la base de datos del proyecto
-- Se ejecuta UNA sola vez desde phpMyAdmin (pestaña SQL)

CREATE DATABASE IF NOT EXISTS academia
	CHARACTER SET utf8mb4
	COLLATE utf8mb4_spanish_ci;

USE academia;

CREATE TABLE IF NOT EXISTS solicitudes (
	id        INT AUTO_INCREMENT PRIMARY KEY,
	nombre    VARCHAR(100) NOT NULL,
	telefono  VARCHAR(20)  NOT NULL,
	sede      VARCHAR(50)  NOT NULL,
	programa  VARCHAR(100) NOT NULL,
	horario   VARCHAR(20)  NOT NULL,
	fecha     DATETIME DEFAULT CURRENT_TIMESTAMP
);
