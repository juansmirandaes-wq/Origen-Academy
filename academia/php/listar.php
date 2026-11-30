<?php
// Este archivo LEE las solicitudes de MySQL y las devuelve en JSON
// Lo usa solo el panel de la academia (panel.html)
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

// 1. Pedir las solicitudes, de la más nueva a la más vieja
$resultado = $conexion->query("SELECT nombre, telefono, sede, programa, horario,
                               DATE_FORMAT(fecha, '%d/%m/%Y %H:%i') AS fecha
                               FROM solicitudes ORDER BY id DESC");

// 2. Pasar cada fila a un arreglo
$lista = [];
while ($fila = $resultado->fetch_assoc()) {
	$lista[] = $fila;
}

// 3. Convertir el arreglo a texto JSON y enviarlo
echo json_encode($lista);

$conexion->close();
?>
