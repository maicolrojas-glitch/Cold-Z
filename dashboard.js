// --- CARGA DE DATOS INICIAL ---
let clientesDB = JSON.parse(localStorage.getItem('clientes')) || [];
let productosDB = JSON.parse(localStorage.getItem('productos')) || [];
let ventasDB = JSON.parse(localStorage.getItem('ventas')) || [];

// --- FUNCIÓN NUCLEAR: RE-INDEXAR Y GUARDAR ---
function reindexarYGuardar(arreglo, claveStorage) {
    arreglo.forEach((item, index) => {
        item.id = index + 1; 
    });
    localStorage.setItem(claveStorage, JSON.stringify(arreglo));
}

// --- LÓGICA DE NAVEGACIÓN ---
function mostrarSeccion(idSeccion) {
    const secciones = document.querySelectorAll('.content-section');
    secciones.forEach(s => s.style.display = 'none');

    const target = document.getElementById(idSeccion);
    if (target) target.style.display = 'block';

    const titulos = {
        'dashboard': 'Panel Administrativo',
        'seccion-clientes': 'Base de Datos de Clientes',
        'seccion-productos': 'Inventario de Productos',
        'seccion-ventas': 'Historial de Ventas',
        'seccion-reportes': 'Reportes y Estadísticas',
        'seccion-api': 'Información Global'
    };
    
    const mainTitle = document.getElementById("main-title");
    if (mainTitle) mainTitle.innerText = titulos[idSeccion] || "Panel";

    // Actualizar datos al navegar
    if (idSeccion === 'seccion-clientes') actualizarTablaClientes();
    if (idSeccion === 'seccion-productos') actualizarTablaProductos();
    if (idSeccion === 'seccion-ventas') actualizarTablaVentasHistorial();
    
    // LLAMADA A LA API: Si entra a Info Global, cargar TRM
    if (idSeccion === 'seccion-api') {
        consultarTRM();
    }
}

// --- MÓDULO API: TRM COLOMBIA ---
async function consultarTRM() {
    const textoValor = document.getElementById("valor-trm");
    const textoFecha = document.getElementById("fecha-trm");

    if (!textoValor) return; // Evitar error si el elemento no existe

    try {
        textoValor.innerText = "Consultando...";
        
        // Petición a la API de Dolar API (específica para Colombia)
        const respuesta = await fetch('https://co.dolarapi.com/v1/trm');
        const datos = await respuesta.json();

        // Actualizar interfaz con formato de moneda colombiana
        textoValor.innerText = `$${datos.valor.toLocaleString('es-CO')}`;
        
        const fecha = new Date(datos.fecha);
        textoFecha.innerText = `Vigencia: ${fecha.toLocaleDateString()}`;

    } catch (error) {
        console.error("Error al consultar la TRM:", error);
        textoValor.innerText = "Error de conexión";
        textoValor.style.color = "#ff4d4d";
    }
}

function actualizarCards() {
    const cardClientes = document.getElementById("card-clientes");
    const cardProductos = document.getElementById("card-productos");
    const cardVentas = document.getElementById("card-ventas");
    const cardIngresos = document.getElementById("card-ingresos");

    const totalIngresos = ventasDB.reduce((sum, v) => sum + (v.total || 0), 0);

    if (cardClientes) cardClientes.innerText = `${clientesDB.length} Registrados`;
    if (cardProductos) cardProductos.innerText = `${productosDB.length} Disponibles`;
    if (cardVentas) cardVentas.innerText = `${ventasDB.length} Registradas`;
    if (cardIngresos) cardIngresos.innerText = `$${totalIngresos.toLocaleString()}`;
}

// --- GESTIÓN DE CLIENTES ---
function guardarCliente() {
    const inputNombre = document.getElementById("regClienteNombre");
    const nombre = inputNombre ? inputNombre.value.trim() : "";

    if (!nombre) return alert("Ingrese un nombre");

    clientesDB.push({ nombre: nombre }); 
    reindexarYGuardar(clientesDB, 'clientes'); 

    actualizarCards();
    actualizarTablaClientes();
    actualizarDatalistClientes();
    
    alert(`Cliente registrado: ${nombre}`);
    if (inputNombre) inputNombre.value = "";
}

function eliminarCliente(id) {
    if(confirm("¿Eliminar este cliente?")) {
        clientesDB = clientesDB.filter(c => c.id !== id);
        reindexarYGuardar(clientesDB, 'clientes');
        actualizarCards();
        actualizarTablaClientes();
        actualizarDatalistClientes();
    }
}

function actualizarTablaClientes() {
    const tabla = document.getElementById("tablaListaClientes");
    if (!tabla) return;
    const tbody = tabla.querySelector("tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    clientesDB.forEach(c => {
        const fila = tbody.insertRow();
        fila.innerHTML = `
            <td>${c.id}</td>
            <td>${c.nombre}</td>
            <td>
                <button onclick="eliminarCliente(${c.id})" style="background:#ff4d4d; color:white; border:none; padding:5px; border-radius:4px; cursor:pointer;">Eliminar</button>
            </td>
        `;
    });
}

// --- GESTIÓN DE PRODUCTOS ---
function guardarProducto() {
    const inputNombre = document.getElementById("regProdNombre");
    const inputPrecio = document.getElementById("regProdPrecio");

    const nombre = inputNombre.value.trim();
    const precio = parseFloat(inputPrecio.value);

    if (nombre && !isNaN(precio)) {
        productosDB.push({ nombre: nombre, precio: precio });
        reindexarYGuardar(productosDB, 'productos');

        actualizarCards();
        actualizarTablaProductos();
        actualizarDatalistProductos();
        
        alert(`Producto agregado: ${nombre}`);
        inputNombre.value = "";
        inputPrecio.value = "";
    }
}

function actualizarTablaProductos() {
    const tabla = document.getElementById("tablaListaProductos");
    if (!tabla) return;
    const tbody = tabla.querySelector("tbody");
    if (!tbody) return;
    tbody.innerHTML = "";

    productosDB.forEach(p => {
        const fila = tbody.insertRow();
        fila.innerHTML = `
            <td>${p.id}</td>
            <td>${p.nombre}</td>
            <td>$${p.precio.toLocaleString()}</td>
            <td>
                <button onclick="eliminarProducto(${p.id})" style="background:#ff4d4d; color:white; border:none; padding:5px; border-radius:4px; cursor:pointer;">Eliminar</button>
            </td>
        `;
    });
}

function eliminarProducto(id) {
    if(confirm("¿Eliminar este producto?")) {
        productosDB = productosDB.filter(p => p.id !== id);
        reindexarYGuardar(productosDB, 'productos');
        actualizarCards();
        actualizarTablaProductos();
        actualizarDatalistProductos();
    }
}

// --- MÓDULO DE VENTAS (MODAL) ---
function abrirModalVenta() {
    const modal = document.getElementById("modalVenta");
    if (modal) modal.style.display = "flex";
    
    const clienteNombre = document.getElementById("clienteNombre");
    const contenedor = document.getElementById("contenedorProductos");
    const totalVenta = document.getElementById("totalVenta");

    if (clienteNombre) clienteNombre.value = "";
    if (contenedor) contenedor.innerHTML = "";
    if (totalVenta) totalVenta.innerText = "0";

    actualizarDatalistClientes();
    actualizarDatalistProductos();
    agregarFila();
}

function cerrarModalVenta() {
    const modal = document.getElementById("modalVenta");
    if (modal) modal.style.display = "none";
}

function agregarFila() {
    const contenedor = document.getElementById("contenedorProductos");
    if (!contenedor) return;

    const div = document.createElement("div");
    div.className = "producto-row";
    div.innerHTML = `
        <input type="text" class="prodNombre" placeholder="Producto" list="listaProductosBusqueda" onchange="autocompletarPrecio(this)">
        <input type="number" class="prodPrecio" placeholder="Precio" oninput="calcularTotalEnTiempoReal()">
        <input type="number" class="prodCant" placeholder="Cant." oninput="calcularTotalEnTiempoReal()">
        <button onclick="this.parentElement.remove(); calcularTotalEnTiempoReal();" style="color:red; background:none; border:none; cursor:pointer; font-weight:bold;">✕</button>
    `;
    contenedor.appendChild(div);
}

function autocompletarPrecio(inputNombre) {
    const producto = productosDB.find(p => p.nombre === inputNombre.value);
    if (producto) {
        const fila = inputNombre.parentElement;
        const inputPrecio = fila.querySelector(".prodPrecio");
        const inputCant = fila.querySelector(".prodCant");

        if (inputPrecio) inputPrecio.value = producto.precio;
        if (inputCant) inputCant.focus();
        
        calcularTotalEnTiempoReal();
    }
}

function calcularTotalEnTiempoReal() {
    let totalAcumulado = 0;
    const filas = document.querySelectorAll(".producto-row");
    
    filas.forEach(fila => {
        const p = parseFloat(fila.querySelector(".prodPrecio").value) || 0;
        const c = parseInt(fila.querySelector(".prodCant").value) || 0;
        totalAcumulado += p * c;
    });

    const displayTotal = document.getElementById("totalVenta");
    if (displayTotal) displayTotal.innerText = totalAcumulado.toLocaleString();
}

function finalizarVenta() {
    const inputCliente = document.getElementById("clienteNombre");
    const cliente = inputCliente ? inputCliente.value.trim() : "";
    const filas = document.querySelectorAll(".producto-row");
    let productosVenta = [];

    filas.forEach(f => {
        const n = f.querySelector(".prodNombre").value;
        const p = parseFloat(f.querySelector(".prodPrecio").value);
        const c = parseInt(f.querySelector(".prodCant").value);
        if (n && p > 0 && c > 0) productosVenta.push({ nombre: n, precio: p, cant: c, subtotal: p * c });
    });

    if (!cliente || productosVenta.length === 0) return alert("Datos incompletos.");

    const total = productosVenta.reduce((s, item) => s + item.subtotal, 0);
    const nuevaVenta = {
        id: Date.now(),
        cliente,
        total,
        productos: productosVenta,
        fecha: new Date().toLocaleDateString()
    };

    ventasDB.push(nuevaVenta);
    localStorage.setItem('ventas', JSON.stringify(ventasDB));

    actualizarCards();
    agregarVentaATablaPrincipal(nuevaVenta);
    cerrarModalVenta();
    alert("Venta registrada con éxito");
}

function agregarVentaATablaPrincipal(v) {
    const tabla = document.getElementById("tablaVentasPrincipal");
    if(!tabla) return;
    const tbody = tabla.querySelector("tbody");
    if(!tbody) return;

    const fila = tbody.insertRow(0);
    fila.innerHTML = `
        <td>${v.cliente}</td>
        <td>${v.productos.map(p => p.nombre).join(", ")}</td>
        <td>${v.productos.reduce((s, p) => s + p.cant, 0)}</td>
        <td style="font-weight:bold; color:#28a745;">$${v.total.toLocaleString()}</td>
    `;
}

// --- BUSCADORES DINÁMICOS ---
function actualizarDatalistClientes() {
    let dl = document.getElementById("listaClientesBusqueda");
    if (dl) {
        dl.innerHTML = clientesDB.map(c => `<option value="${c.nombre}">`).join("");
    }
}

function actualizarDatalistProductos() {
    let dl = document.getElementById("listaProductosBusqueda");
    if (dl) {
        dl.innerHTML = productosDB.map(p => `<option value="${p.nombre}">`).join("");
    }
}

// --- INICIALIZACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
    actualizarCards();
    actualizarDatalistClientes();
    actualizarDatalistProductos();
    
    if (document.getElementById("tablaListaClientes")) actualizarTablaClientes();
    if (document.getElementById("tablaListaProductos")) actualizarTablaProductos();
    
    const tablaPrincipal = document.getElementById("tablaVentasPrincipal");
    if (tablaPrincipal) {
        const tbody = tablaPrincipal.querySelector("tbody");
        if (tbody) {
            tbody.innerHTML = "";
            ventasDB.slice().reverse().forEach(v => agregarVentaATablaPrincipal(v));
        }
    }
});