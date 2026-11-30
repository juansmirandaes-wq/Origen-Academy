<?php
// Datos para conectarse a MySQL (los que trae XAMPP por defecto)
$servidor  = "localhost";
$usuario   = "root";
$clave     = "";
$basedatos = "academia";

// Que PHP no lance errores automáticos: los manejamos nosotros
mysqli_report(MYSQLI_REPORT_OFF);

// Abrir la conexión
$conexion = new mysqli($servidor, $usuario, $clave, $basedatos);

// Si falla, avisar en formato JSON y detener
if ($conexion->connect_error) {
	echo json_encode(["ok" => false, "mensaje" => "No se pudo conectar a la base de datos."]);
	exit;
}

// Para que las tildes y la ñ se guarden bien
$conexion->set_charset("utf8mb4");
?>
