// =========================================================
// VARIABLES GLOBALES: aquí quedan guardados los datos que llegan por AJAX
// =========================================================
let programas = [];
let sedes = [];
let ciudades = [];
let promociones = [];


// =========================================================
// 1. UNA SOLA FUNCIÓN AJAX que reutilizamos para todo
//    ruta   → el archivo que se va a pedir
//    accion → la función que se ejecuta cuando llegue la respuesta
// =========================================================
function pedir(ruta, accion){
	const obj = new XMLHttpRequest();
	obj.onload = function(){
		let datos = JSON.parse(this.responseText);   // texto JSON → datos de JavaScript
		accion(datos);
	}
	obj.open("GET", ruta);
	obj.send();
}


// =========================================================
// 2. PROGRAMAS: dibujar las tarjetas
// =========================================================
function mostrarProgramas(lista){
	let html = "";
	for(let i = 0; i < lista.length; i++){
		let p = lista[i];
		let tipo = "Técnico laboral";
		if(p.tipo == "corto"){ tipo = "Curso corto"; }

		let temas = "";
		for(let j = 0; j < p.aprendes.length; j++){
			temas = temas + "<li>" + p.aprendes[j] + "</li>";
		}

		html = html + "<div class='tarjeta'>"
			+ "<img src='" + p.icono + "' alt='" + p.nombre + "'>"
			+ "<div class='tipo'>" + tipo + " · " + p.duracion + "</div>"
			+ "<h3>" + p.nombre + "</h3>"
			+ "<p>" + p.descripcion + "</p>"
			+ "<div class='precio'>" + pesos(p.precio) + " <small>valor de referencia</small></div>"
			+ "<button class='ver-mas' onclick='verTemas(" + p.id + ", this)'>+ Qué vas a aprender</button>"
			+ "<ul class='aprendes' id='temas" + p.id + "'>" + temas + "</ul>"
			+ "</div>";
	}
	document.getElementById('listaProgramas').innerHTML = html;
}

// Mostrar u ocultar la lista de temas de un programa
function verTemas(id, boton){
	let lista = document.getElementById('temas' + id);
	if(lista.style.display == "block"){
		lista.style.display = "none";
		boton.innerHTML = "+ Qué vas a aprender";
	}else{
		lista.style.display = "block";
		boton.innerHTML = "− Ocultar temas";
	}
}

// Filtrar por tipo (no vuelve a pedir nada al servidor)
function filtrar(tipo, boton){
	let botones = document.getElementsByClassName('filtro');
	for(let i = 0; i < botones.length; i++){
		botones[i].className = "filtro";
	}
	boton.className = "filtro activo";

	if(tipo == "todos"){
		mostrarProgramas(programas);
		return;
	}
	let resultado = [];
	for(let i = 0; i < programas.length; i++){
		if(programas[i].tipo == tipo){
			resultado.push(programas[i]);
		}
	}
	mostrarProgramas(resultado);
}

// Dar formato de pesos colombianos: 3600000 → $3.600.000
function pesos(valor){
	return "$" + valor.toLocaleString("es-CO");
}


// =========================================================
// 3. COTIZADOR DE PROMOCIONES
// =========================================================
function mostrarCotizador(){
	let html = "";
	for(let i = 0; i < programas.length; i++){
		html = html + "<label class='opcion'>"
			+ "<span><input type='checkbox' value='" + i + "' class='elegido' onchange='calcular()'>"
			+ programas[i].nombre + "</span>"
			+ "<b>" + pesos(programas[i].precio) + "</b>"
			+ "</label>";
	}
	document.getElementById('listaCotizar').innerHTML = html;

	let textos = "";
	for(let i = 0; i < promociones.length; i++){
		textos = textos + promociones[i].texto + ". ";
	}
	document.getElementById('textoPromos').innerHTML = textos;
}

function calcular(){
	let casillas = document.getElementsByClassName('elegido');
	let cantidad = 0;
	let subtotal = 0;

	for(let i = 0; i < casillas.length; i++){
		if(casillas[i].checked){
			cantidad = cantidad + 1;
			subtotal = subtotal + programas[casillas[i].value].precio;
		}
	}

	if(cantidad == 0){
		document.getElementById('resumen').innerHTML = "<p>Selecciona uno o más programas para ver tu inversión.</p>";
		return;
	}

	// Buscar el mayor descuento al que alcanza
	let descuento = 0;
	for(let i = 0; i < promociones.length; i++){
		if(cantidad >= promociones[i].minimo){
			descuento = promociones[i].descuento;
		}
	}

	let ahorro = subtotal * descuento / 100;
	let total = subtotal - ahorro;

	let html = "<p>Programas elegidos: <b>" + cantidad + "</b></p>";
	if(descuento > 0){
		html = html + "<p class='tachado'>" + pesos(subtotal) + "</p>"
			+ "<p>Descuento: <b>" + descuento + " %</b> (ahorras " + pesos(ahorro) + ")</p>";
	}else{
		html = html + "<p>Agrega otro programa y obtén descuento.</p>";
	}
	html = html + "<p class='total'>" + pesos(total) + "</p>"
		+ "<a href='#contacto' class='boton'>Quiero este plan</a>";
	document.getElementById('resumen').innerHTML = html;
}


// =========================================================
// 4. SEDES Y SEDE MÁS CERCANA
// =========================================================
function mostrarSedes(cercana){
	let html = "";
	for(let i = 0; i < sedes.length; i++){
		let s = sedes[i];
		let clase = "tarjeta sede";
		if(i == cercana){ clase = "tarjeta sede cercana"; }

		html = html + "<div class='" + clase + "'>"
			+ "<div class='tipo'>" + s.departamento + "</div>"
			+ "<h3>" + s.ciudad + "</h3>"
			+ "<p>📍 " + s.direccion + "</p>"
			+ "<p>📞 " + s.telefono + "</p>"
			+ "<p>🕒 " + s.horario + "</p>"
			+ "<a class='boton' target='_blank' href='https://wa.me/" + s.whatsapp + "'>WhatsApp</a>"
			+ "<a class='boton boton-negro' target='_blank' href='https://www.google.com/maps/search/?api=1&query="
			+ encodeURIComponent("Origen Academy " + s.direccion + " " + s.ciudad) + "'>Cómo llegar</a>"
			+ "</div>";
	}
	document.getElementById('listaSedes').innerHTML = html;
}

// Distancia aproximada en kilómetros entre dos puntos
// (cada grado de latitud o longitud mide unos 111 km cerca del ecuador)
function distancia(lat1, lng1, lat2, lng2){
	let x = (lat2 - lat1) * 111;
	let y = (lng2 - lng1) * 111;
	return Math.sqrt(x * x + y * y);   // teorema de Pitágoras
}

// Recorre las sedes y se queda con la de menor distancia
function buscarCercana(lat, lng, lugar){
	let mejor = 0;
	let menor = distancia(lat, lng, sedes[0].lat, sedes[0].lng);
	for(let i = 1; i < sedes.length; i++){
		let d = distancia(lat, lng, sedes[i].lat, sedes[i].lng);
		if(d < menor){
			menor = d;
			mejor = i;
		}
	}
	document.getElementById('sedeCercana').innerHTML = "Desde " + lugar + ", tu sede más cercana es <b class='rojo'>"
		+ sedes[mejor].ciudad + "</b>, a unos " + Math.round(menor) + " km.";
	mostrarSedes(mejor);
	document.getElementById('sede').value = sedes[mejor].ciudad;
}

// Opción 1: el navegador da la ubicación (pide permiso al usuario)
function usarUbicacion(){
	if(!navigator.geolocation){
		document.getElementById('sedeCercana').innerHTML = "Tu navegador no permite ubicación. Escoge tu ciudad.";
		return;
	}
	document.getElementById('sedeCercana').innerHTML = "Buscando tu ubicación...";
	navigator.geolocation.getCurrentPosition(
		function(posicion){
			buscarCercana(posicion.coords.latitude, posicion.coords.longitude, "tu ubicación");
		},
		function(){
			document.getElementById('sedeCercana').innerHTML = "No diste permiso de ubicación. Escoge tu ciudad en la lista.";
		}
	);
}

// Opción 2: el usuario escoge su ciudad
function llenarCiudades(){
	let html = "<option value=''>Escoge tu ciudad</option>";
	for(let i = 0; i < ciudades.length; i++){
		html = html + "<option value='" + i + "'>" + ciudades[i].nombre + "</option>";
	}
	document.getElementById('ciudad').innerHTML = html;
}

function elegirCiudad(){
	let i = document.getElementById('ciudad').value;
	if(i == ""){ return; }
	buscarCercana(ciudades[i].lat, ciudades[i].lng, ciudades[i].nombre);
}


// =========================================================
// NOVEDADES: tarjetas con imagen de las publicaciones
// =========================================================
function mostrarNovedades(lista){
	let html = "";
	for(let i = 0; i < lista.length; i++){
		html = html + "<div class='novedad'>"
			+ "<img src='" + lista[i].imagen + "' alt='" + lista[i].titulo + "'>"
			+ "<h3>" + lista[i].titulo + "</h3>"
			+ "<p>" + lista[i].texto + "</p>"
			+ "</div>";
	}
	document.getElementById('listaNovedades').innerHTML = html;
}


// =========================================================
// 5. FORMULARIO: llenar las listas desplegables
// =========================================================
function llenarFormulario(){
	let html = "<option value=''>¿Qué sede te interesa?</option>";
	for(let i = 0; i < sedes.length; i++){
		html = html + "<option>" + sedes[i].ciudad + "</option>";
	}
	document.getElementById('sede').innerHTML = html;
}

function llenarProgramasFormulario(){
	let html = "<option value=''>¿Qué programa te interesa?</option>";
	for(let i = 0; i < programas.length; i++){
		html = html + "<option>" + programas[i].nombre + "</option>";
	}
	document.getElementById('programa').innerHTML = html;
}


// =========================================================
// 6. AJAX + PHP: enviar la solicitud para guardarla en MySQL
// =========================================================
function enviarSolicitud(){
	let nombre = document.getElementById('nombre').value;
	let telefono = document.getElementById('telefono').value;
	let sede = document.getElementById('sede').value;
	let programa = document.getElementById('programa').value;
	let horario = document.getElementById('horario').value;

	if(nombre == "" || telefono == "" || sede == "" || programa == "" || horario == ""){
		document.getElementById('mensaje').innerHTML = "<p class='error'>Completa todos los campos.</p>";
		return;
	}

	const obj = new XMLHttpRequest();
	obj.onload = function(){
		let respuesta = JSON.parse(this.responseText);
		if(respuesta.ok){
			document.getElementById('mensaje').innerHTML = "<p class='correcto'>" + respuesta.mensaje + "</p>";
			document.getElementById('nombre').value = "";
			document.getElementById('telefono').value = "";
		}else{
			document.getElementById('mensaje').innerHTML = "<p class='error'>" + respuesta.mensaje + "</p>";
		}
	}
	obj.open("POST", "php/guardar.php");
	obj.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
	obj.send("nombre=" + encodeURIComponent(nombre)
		+ "&telefono=" + encodeURIComponent(telefono)
		+ "&sede=" + encodeURIComponent(sede)
		+ "&programa=" + encodeURIComponent(programa)
		+ "&horario=" + encodeURIComponent(horario));
}


// =========================================================
// AL ABRIR LA PÁGINA: pedir los 5 archivos JSON
// =========================================================
window.onload = function(){
	pedir("data/programas.json", function(datos){
		programas = datos;
		mostrarProgramas(programas);
		llenarProgramasFormulario();
		pedir("data/promociones.json", function(datos){
			promociones = datos;
			mostrarCotizador();
		});
	});
	pedir("data/sedes.json", function(datos){
		sedes = datos;
		mostrarSedes(-1);
		llenarFormulario();
	});
	pedir("data/novedades.json", function(datos){
		mostrarNovedades(datos);
	});
	pedir("data/ciudades.json", function(datos){
		ciudades = datos;
		llenarCiudades();
	});
}
