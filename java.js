// java.js

// --- Constantes para Almacenamiento Local y Prefijos ---
const APP_PREFIX = 'gallosApp_'; // Prefijo para claves de localStorage
const LOGGED_IN_KEY = `${APP_PREFIX}loggedInUser`;
const USERS_KEY = `${APP_PREFIX}users`;
const ROOSTERS_KEY = `${APP_PREFIX}roosters`; // Clave para los gallos
const MENU_STATS_KEY = `${APP_PREFIX}menuStats`; // Esta clave ya no se usará, pero la dejo para referencia

// --- Funciones de Utilidad ---

/**
 * Verifica si un usuario está actualmente logueado.
 * @returns {boolean} - true si hay un usuario logueado, false en caso contrario.
 */
function isUserLoggedIn() {
    return localStorage.getItem(LOGGED_IN_KEY) !== null;
}

/**
 * Obtiene los datos del usuario logueado.
 * @returns {object|null} - Objeto con los datos del usuario o null si no hay nadie logueado.
 */
function getLoggedInUser() {
    const userData = localStorage.getItem(LOGGED_IN_KEY);
    return userData ? JSON.parse(userData) : null;
}

/**
 * Obtiene todos los usuarios registrados del almacenamiento local.
 * @returns {object} - Objeto donde las claves son nombres de usuario y los valores son sus datos.
 */
function getRegisteredUsers() {
    const usersData = localStorage.getItem(USERS_KEY);
    return usersData ? JSON.parse(usersData) : {};
}

/**
 * Guarda el objeto de usuarios en el almacenamiento local.
 * @param {object} users - Objeto que contiene todos los usuarios a guardar.
 */
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/**
 * Obtiene todos los gallos registrados del almacenamiento local.
 * @returns {Array} - Array de objetos de gallos.
 */
function getAllRoosters() {
    return JSON.parse(localStorage.getItem(ROOSTERS_KEY)) || [];
}

/**
 * Guarda el array de gallos en el almacenamiento local.
 * @param {Array} roosters - Array de objetos de gallos a guardar.
 */
function saveAllRoosters(roosters) {
    localStorage.setItem(ROOSTERS_KEY, JSON.stringify(roosters));
}

/**
 * Protege las rutas de la aplicación, redirigiendo al usuario si no está logueado
 * o si intenta acceder a páginas de login/registro estando ya logueado.
 */
function protectRoute() {
    // Páginas que requieren que el usuario esté logueado
    const protectedPages = [
        'welcome.html',
        'menu.html',
        'estadisticas.html',
        'regallo.html',
        'garegi.html',
        'calificar_gallos.html'
    ];
    const currentPage = window.location.pathname.split('/').pop(); // Obtiene el nombre del archivo actual

    // Si la página actual está protegida y el usuario NO está logueado, redirige al index (login)
    if (protectedPages.includes(currentPage) && !isUserLoggedIn()) {
        window.location.href = 'index.html';
    }
    // Si la página actual es index o register y el usuario SÍ está logueado, redirige a welcome
    else if ((currentPage === 'index.html' || currentPage === 'register.html') && isUserLoggedIn()) {
        window.location.href = 'welcome.html';
    }
}

/**
 * Función de utilidad para obtener un parámetro de la URL.
 * @param {string} name - El nombre del parámetro a buscar.
 * @param {string} url - La URL completa (por defecto, la URL actual de la ventana).
 * @returns {string|null} - El valor del parámetro o null si no se encuentra.
 */
function getParameterByName(name, url = window.location.href) {
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

// --- Lógica Específica de Páginas (Ejecutada al cargar el DOM) ---

document.addEventListener('DOMContentLoaded', () => {
    protectRoute(); // Llama a la función de protección de rutas al cargar la página

    const currentPage = window.location.pathname.split('/').pop(); // Obtiene el nombre del archivo actual

    // Lógica para 'index.html' (Página de Login)
    if (currentPage === 'index.html') {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                const loginMessage = document.getElementById('loginMessage');

                const users = getRegisteredUsers();
                if (username === 'test' && password === 'test') { // Credenciales de prueba
                    localStorage.setItem(LOGGED_IN_KEY, JSON.stringify({ username: 'test' }));
                    window.location.href = 'welcome.html';
                    return;
                }

                if (users[username] && users[username].password === password) {
                    localStorage.setItem(LOGGED_IN_KEY, JSON.stringify({ username }));
                    window.location.href = 'welcome.html';
                } else {
                    loginMessage.textContent = 'Usuario o contraseña incorrectos.';
                    loginMessage.className = 'error-message';
                }
            });
        }
    }

    // Lógica para 'register.html' (Página de Registro)
    if (currentPage === 'register.html') {
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('regUsername').value;
                const password = document.getElementById('regPassword').value;
                const confirmPassword = document.getElementById('regConfirmPassword').value;
                const registerMessage = document.getElementById('registerMessage');

                if (password !== confirmPassword) {
                    registerMessage.textContent = 'Las contraseñas no coinciden.';
                    registerMessage.className = 'error-message';
                    return;
                }

                const users = getRegisteredUsers();
                if (users[username]) {
                    registerMessage.textContent = 'El nombre de usuario ya existe.';
                    registerMessage.className = 'error-message';
                    return;
                }

                users[username] = { password };
                saveUsers(users);
                localStorage.setItem(LOGGED_IN_KEY, JSON.stringify({ username }));
                registerMessage.textContent = '¡Registro exitoso! Redirigiendo...';
                registerMessage.className = 'success-message';
                setTimeout(() => {
                    window.location.href = 'welcome.html';
                }, 1500);
            });
        }
    }

    // Lógica para 'welcome.html' (Página de Bienvenida)
    if (currentPage === 'welcome.html') {
        const welcomeMsgElement = document.getElementById('welcomeMessage');
        const user = getLoggedInUser();
        if (user && welcomeMsgElement) {
            welcomeMsgElement.textContent = `¡Bienvenido, ${user.username}!`;
        }
    }

    // Lógica para 'menu.html' (Contadores)
    if (currentPage === 'menu.html') {
        const totalAvesEl = document.querySelector('.editable-counter[data-key="totalAves"]');
        const padrotesEl = document.querySelector('.editable-counter[data-key="padrotes"]');
        const madrillasEl = document.querySelector('.editable-counter[data-key="madrillas"]');
        const pollosEl = document.querySelector('.editable-counter[data-key="pollos"]');

        function updateMenuCounters() {
            const roosters = getAllRoosters();
            let total = roosters.length;
            let padrotes = 0;
            let madrillas = 0;
            let pollos = 0;

            roosters.forEach(rooster => {
                const sexo = rooster.sexo ? rooster.sexo.toLowerCase() : '';
                if (sexo === 'gallo') {
                    padrotes++;
                } else if (sexo === 'gallina') {
                    madrillas++;
                } else if (sexo === 'pollo') {
                    pollos++;
                }
            });

            if (totalAvesEl) totalAvesEl.textContent = total;
            if (padrotesEl) padrotesEl.textContent = padrotes;
            if (madrillasEl) madrillasEl.textContent = madrillas;
            if (pollosEl) pollosEl.textContent = pollos;
        }

        updateMenuCounters();
    }


    // Lógica para 'regallo.html' (Registro de Gallos)
    if (currentPage === 'regallo.html') {
        const regalloForm = document.getElementById('regalloForm');
        const imagenGalloInput = document.getElementById('imagenGallo');
        const fileNameDisplay = document.getElementById('fileName');
        const regalloMessage = document.getElementById('regalloMessage');

        if (imagenGalloInput) {
            imagenGalloInput.addEventListener('change', () => {
                fileNameDisplay.textContent = imagenGalloInput.files.length > 0 ? `Archivo: ${imagenGalloInput.files[0].name}` : '';
            });
        }

        if (regalloForm) {
            regalloForm.addEventListener('submit', (e) => {
                e.preventDefault();

                // --- CAPTURANDO LOS NUEVOS CAMPOS DEL FORMULARIO ---
                const anioNacimiento = document.getElementById('anioNacimientoGallo').value;
                const mesNacimiento = document.getElementById('mesNacimientoGallo').value;
                const diaNacimiento = document.getElementById('diaNacimientoGallo').value;
                const placa = document.getElementById('placaGallo').value;
                const propietario = document.getElementById('propietarioGalloReg').value;
                const colorPrincipal = document.getElementById('colorPrincipalGallo').value;
                const marca = document.getElementById('marcaGallo').value;
                const tipo = document.getElementById('tipoGallo').value;
                const sexo = document.getElementById('sexoGallo').value; // Ahora captura el valor del select
                const imagenFile = imagenGalloInput.files.length > 0 ? imagenGalloInput.files[0].name : 'N/A';

                // --- VALIDACIÓN DE PLACA ---
                let roosters = getAllRoosters();
                if (roosters.some(rooster => rooster.placa === placa)) {
                    regalloMessage.textContent = 'Error: Ya existe un gallo con esa placa.';
                    regalloMessage.className = 'error-message';
                    return;
                }

                // --- CREANDO EL OBJETO GALLO CON TODOS LOS NUEVOS CAMPOS ---
                roosters.push({
                    placa,
                    propietario,
                    anioNacimiento,
                    mesNacimiento,
                    diaNacimiento,
                    colorPrincipal,
                    marca,
                    tipo,
                    sexo,
                    imagenFile,
                    calificacion: null,
                    comentariosCalificacion: null
                });
                saveAllRoosters(roosters);

                regalloMessage.textContent = '¡Gallo registrado exitosamente!';
                regalloMessage.className = 'success-message';
                regalloForm.reset();
                fileNameDisplay.textContent = '';
                setTimeout(() => { regalloMessage.textContent = ''; }, 3000);
            });
        }
    }

    // Lógica para 'calificar_gallos.html' (Formulario de Calificación)
    if (currentPage === 'calificar_gallos.html') {
        const calificarForm = document.getElementById('calificarForm');
        const selectPlaca = document.getElementById('placaGalloCalificar');
        const calificacionInput = document.getElementById('calificacion');
        const comentariosInput = document.getElementById('comentarios');
        const calificarMessage = document.getElementById('calificarMessage');
        const submitButton = calificarForm ? calificarForm.querySelector('button[type="submit"]') : null;

        function populateRoosterSelect() {
            const roosters = getAllRoosters();
            selectPlaca.innerHTML = '<option value="">Selecciona la placa del gallo</option>';

            if (roosters.length === 0) {
                const noRoostersOption = document.createElement('option');
                noRoostersOption.value = '';
                noRoostersOption.textContent = 'No hay gallos registrados';
                noRoostersOption.disabled = true;
                selectPlaca.appendChild(noRoostersOption);
                if (submitButton) {
                    submitButton.disabled = true;
                }
            } else {
                roosters.forEach(rooster => {
                    const option = document.createElement('option');
                    option.value = rooster.placa;
                    option.textContent = `${rooster.placa} - ${rooster.propietario}`;
                    selectPlaca.appendChild(option);
                });
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        }

        populateRoosterSelect();

        if (calificarForm) {
            calificarForm.addEventListener('submit', (e) => {
                e.preventDefault();

                const placa = selectPlaca.value;
                const calificacion = calificacionInput.value;
                const comentarios = comentariosInput.value;

                if (!placa || !calificacion) {
                    calificarMessage.textContent = 'Por favor, selecciona un gallo y una calificación.';
                    calificarMessage.className = 'message error-message';
                    return;
                }

                let roosters = getAllRoosters();
                const roosterIndex = roosters.findIndex(r => r.placa === placa);

                if (roosterIndex !== -1) {
                    roosters[roosterIndex].calificacion = calificacion;
                    roosters[roosterIndex].comentariosCalificacion = comentarios;
                    saveAllRoosters(roosters);

                    calificarMessage.textContent = '¡Calificación guardada exitosamente!';
                    calificarMessage.className = 'message success-message';
                    calificarForm.reset();
                    populateRoosterSelect();

                    window.location.href = `garegi.html?placaGallo=${placa}&calificacion=${calificacion}&comentarios=${encodeURIComponent(comentarios)}#calificacionHeader`;

                } else {
                    calificarMessage.textContent = 'Error: Gallo no encontrado.';
                    calificarMessage.className = 'message error-message';
                }
            });
        }
    }

    // Lógica para 'garegi.html' (Gallos Registrados y Búsqueda + Calificación Recibida)
    if (currentPage === 'garegi.html') {
        const tablaGallosBody = document.querySelector('#tablaGallos tbody');
        const buscarPlacaInput = document.getElementById('buscarPlaca');
        const noGallosMessage = document.getElementById('noGallosMessage');

        // Función para mostrar gallos (modificada para incluir calificación y comentarios)
        function displayRoosters(roostersToDisplay) {
            tablaGallosBody.innerHTML = '';
            if (roostersToDisplay.length === 0) {
                noGallosMessage.style.display = 'block';
                const tablaGallos = document.getElementById('tablaGallos');
                if (tablaGallos) {
                    tablaGallos.style.display = 'none';
                }
                return;
            }
            noGallosMessage.style.display = 'none';
            const tablaGallos = document.getElementById('tablaGallos');
            if (tablaGallos) {
                tablaGallos.style.display = '';
            }

            roostersToDisplay.forEach(gallo => {
                const row = tablaGallosBody.insertRow();
                row.insertCell().textContent = gallo.placa;
                row.insertCell().textContent = gallo.propietario;
                row.insertCell().textContent = `${gallo.diaNacimiento}/${gallo.mesNacimiento}/${gallo.anioNacimiento}`;
                row.insertCell().textContent = gallo.colorPrincipal;
                row.insertCell().textContent = gallo.marca || 'N/A';
                row.insertCell().textContent = gallo.tipo || 'N/A';
                row.insertCell().textContent = gallo.sexo || 'N/A';
                row.insertCell().textContent = gallo.imagenFile;

                const cellAcciones = row.insertCell();
                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Eliminar';
                deleteButton.classList.add('btn-delete');
                deleteButton.dataset.placa = gallo.placa;

                deleteButton.addEventListener('click', function() {
                    const placaToDelete = this.dataset.placa;
                    deleteRooster(placaToDelete);
                });
                cellAcciones.appendChild(deleteButton);

                const calificacionCell = row.insertCell();
                if (gallo.calificacion !== null && gallo.calificacion !== undefined) {
                    let calificacionTexto = '';
                    switch (gallo.calificacion) {
                        case '1': calificacionTexto = '1 - Muy Malo'; break;
                        case '2': calificacionTexto = '2 - Malo'; break;
                        case '3': calificacionTexto = '3 - Regular'; break;
                        case '4': calificacionTexto = '4 - Bueno'; break;
                        case '5': calificacionTexto = '5 - Excelente'; break;
                        default: calificacionTexto = 'N/A';
                    }
                    calificacionCell.textContent = calificacionTexto;
                    if (gallo.comentariosCalificacion && gallo.comentariosCalificacion.trim() !== '') {
                        calificacionCell.title = `Comentarios: ${gallo.comentariosCalificacion}`;
                    } else {
                        calificacionCell.title = 'Sin comentarios adicionales';
                    }
                } else {
                    calificacionCell.textContent = 'Sin calificar';
                    calificacionCell.title = 'Este gallo aún no ha sido calificado.';
                }
            });
        }

        function deleteRooster(placa) {
            let roosters = getAllRoosters();
            roosters = roosters.filter(gallo => gallo.placa !== placa);
            saveAllRoosters(roosters);
            const searchTerm = buscarPlacaInput.value.toLowerCase();
            const filteredRoosters = roosters.filter(gallo =>
                gallo.placa.toLowerCase().includes(searchTerm)
            );
            displayRoosters(filteredRoosters);
        }

        let currentRoosters = getAllRoosters();
        displayRoosters(currentRoosters);

        if (buscarPlacaInput) {
            buscarPlacaInput.addEventListener('input', () => {
                const searchTerm = buscarPlacaInput.value.toLowerCase();
                currentRoosters = getAllRoosters();
                const filteredRoosters = currentRoosters.filter(gallo =>
                    gallo.placa.toLowerCase().includes(searchTerm)
                );
                displayRoosters(filteredRoosters);
            });
        }

        // --- LÓGICA PARA MOSTRAR LA ÚLTIMA CALIFICACIÓN RECIBIDA EN GAREGI.HTML ---
        const calificacionRecibidaContainer = document.getElementById('calificacionRecibidaContainer');
        const placaGalloDisplay = document.getElementById('placaGalloDisplay');
        const calificacionDisplay = document.getElementById('calificacionDisplay');
        const comentariosDisplay = document.getElementById('comentariosDisplay');

        const urlParams = new URLSearchParams(window.location.search);
        const placaGalloParam = urlParams.get('placaGallo');
        const calificacionNumParam = urlParams.get('calificacion');
        const comentariosParam = urlParams.get('comentarios');

        if (placaGalloParam || calificacionNumParam || comentariosParam) {
            let calificacionTexto = '';
            switch (calificacionNumParam) {
                case '1': calificacionTexto = '1 - Muy Malo'; break;
                case '2': calificacionTexto = '2 - Malo'; break;
                case '3': calificacionTexto = '3 - Regular'; break;
                case '4': calificacionTexto = '4 - Bueno'; break;
                case '5': calificacionTexto = '5 - Excelente'; break;
                default: calificacionTexto = 'No especificada';
            }

            if (placaGalloDisplay) placaGalloDisplay.textContent = placaGalloParam || 'N/A';
            if (calificacionDisplay) calificacionDisplay.textContent = calificacionTexto;
            if (comentariosDisplay) comentariosDisplay.textContent = comentariosParam || 'Sin comentarios';

            if (calificacionRecibidaContainer) {
                calificacionRecibidaContainer.style.display = 'block';
            }

            if (window.location.hash === '#calificacionHeader') {
                const header = document.getElementById('calificacionHeader');
                if (header) {
                    header.scrollIntoView({ behavior: 'smooth' });
                }
            }
        }
    }

    // Botón de Logout (presente en varias páginas)
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem(LOGGED_IN_KEY);
            window.location.href = 'index.html';
        });
    }
});