<?php
// Este archivo RECIBE la solicitud de información y la GUARDA en MySQL
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

// 1. Recibir los datos que mandó JavaScript por POST
$nombre   = trim($_POST["nombre"] ?? "");
$telefono = trim($_POST["telefono"] ?? "");
$sede     = trim($_POST["sede"] ?? "");
$programa = trim($_POST["programa"] ?? "");
$horario  = trim($_POST["horario"] ?? "");

// 2. Validar en el servidor (el navegador se puede saltar, el servidor no)
if ($nombre == "" || $telefono == "" || $sede == "" || $programa == "" || $horario == "") {
	echo json_encode(["ok" => false, "mensaje" => "Faltan datos."]);
	exit;
}

// 3. Guardar con una consulta preparada (evita la inyección SQL)
$sql = $conexion->prepare("INSERT INTO solicitudes (nombre, telefono, sede, programa, horario) VALUES (?, ?, ?, ?, ?)");
$sql->bind_param("sssss", $nombre, $telefono, $sede, $programa, $horario);

// 4. Responder en JSON si salió bien o mal
if ($sql->execute()) {
	echo json_encode(["ok" => true, "mensaje" => "¡Gracias, " . $nombre . "! La sede de " . $sede . " te contactará pronto."]);
} else {
	echo json_encode(["ok" => false, "mensaje" => "No se pudo guardar la solicitud."]);
}

$sql->close();
$conexion->close();
?>
