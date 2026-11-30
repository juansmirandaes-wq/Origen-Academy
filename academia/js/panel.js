// Aquí quedan guardadas las solicitudes que llegan de MySQL
let solicitudes = [];

// AJAX: pedir las solicitudes a php/listar.php
function cargarSolicitudes(){
	const obj = new XMLHttpRequest();
	obj.onload = function(){
		let datos = JSON.parse(this.responseText);
		if(datos.ok == false){
			document.getElementById('listaSolicitudes').innerHTML = "<p class='error'>" + datos.mensaje + "</p>";
			return;
		}
		solicitudes = datos;
		mostrarSolicitudes(solicitudes);
	}
	obj.open("GET", "php/listar.php");
	obj.send();
}

// Dibujar la tabla
function mostrarSolicitudes(lista){
	if(lista.length == 0){
		document.getElementById('listaSolicitudes').innerHTML = "<p>No hay solicitudes todavía.</p>";
		return;
	}
	let html = "<table class='tabla'><tr><th>Nombre</th><th>Teléfono</th><th>Sede</th><th>Programa</th><th>Llamar en la</th><th>Fecha</th></tr>";
	for(let i = 0; i < lista.length; i++){
		html = html + "<tr>"
			+ "<td>" + lista[i].nombre + "</td>"
			+ "<td>" + lista[i].telefono + "</td>"
			+ "<td>" + lista[i].sede + "</td>"
			+ "<td>" + lista[i].programa + "</td>"
			+ "<td>" + lista[i].horario + "</td>"
			+ "<td>" + lista[i].fecha + "</td>"
			+ "</tr>";
	}
	html = html + "</table>";
	document.getElementById('listaSolicitudes').innerHTML = html;
}

// Filtrar por sede (sin volver a pedir al servidor)
function filtrarSede(sede, boton){
	let botones = document.getElementsByClassName('filtro');
	for(let i = 0; i < botones.length; i++){
		botones[i].className = "filtro";
	}
	boton.className = "filtro activo";

	if(sede == "todas"){
		mostrarSolicitudes(solicitudes);
		return;
	}
	let resultado = [];
	for(let i = 0; i < solicitudes.length; i++){
		if(solicitudes[i].sede == sede){
			resultado.push(solicitudes[i]);
		}
	}
	mostrarSolicitudes(resultado);
}

window.onload = cargarSolicitudes;
