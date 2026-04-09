/**
 * ReciclApp Calama - Core Logic
 */

const puntosReciclaje = [
    {
        id: 1,
        nombre: "Punto Limpio Sodimac (Mall Plaza)",
        direccion: "Av. Balmaceda 3398, Calama",
        lat: -22.4480,
        lng: -68.9204,
        contenedores: ["Plásticos", "Aluminio", "Cartón", "Papel", "Tetrapak", "Electrónicos"],
        detalles: "Ubicado en el estacionamiento de Sodimac Homecenter. Operado por TriCiclos."
    },
    {
        id: 2,
        nombre: "Punto Verde Parque El Loa",
        direccion: "Paseo Río Loa (Interior Parque)",
        lat: -22.4814,
        lng: -68.9281,
        contenedores: ["Plásticos", "Vidrio", "Papel", "Cartón", "Latas"],
        detalles: "Ubicado dentro del recinto del parque. Acceso gratuito para peatones."
    },
    {
        id: 3,
        nombre: "Punto Limpio REM Calama",
        direccion: "Av. Granaderos 2548, Calama",
        lat: -22.4554,
        lng: -68.9278,
        contenedores: ["Metales", "Baterías", "Aceites", "Neumáticos"],
        detalles: "Especializado en residuos industriales y peligrosos menores."
    },
    {
        id: 4,
        nombre: "Calama Recicla (Puerto Seco)",
        direccion: "Gilberto Gómez Contardo Mz A1 Sitio 16",
        lat: -22.4357,
        lng: -68.9103,
        contenedores: ["Ropa", "Madera", "Plásticos", "Vidrios"],
        detalles: "Centro de gestión integral en el sector industrial Puerto Seco."
    },
    {
        id: 5,
        nombre: "Punto Verde La Cascada",
        direccion: "Sector La Cascada, Calama",
        lat: -22.4835,
        lng: -68.9325,
        contenedores: ["Plásticos", "Vidrio", "Latas"],
        detalles: "Punto verde vecinal para la comunidad del sector poniente."
    },
    {
        id: 6,
        nombre: "Punto Limpio Unimarc Huaytiquina",
        direccion: "Av. Huaytiquina con Chorrillos",
        lat: -22.4641,
        lng: -68.9285,
        contenedores: ["Pilas", "Plásticos", "Papel"],
        detalles: "Módulo de reciclaje para clientes del supermercado."
    }
];

// Map Icon Config
const containerIcons = {
    "Plásticos": '<i class="fas fa-bottle-water"></i>',
    "Vidrio": '<i class="fas fa-wine-bottle"></i>',
    "Papel/Cartón": '<i class="fas fa-scroll"></i>',
    "Latas": '<i class="fas fa-vial-circle-check"></i>',
    "Aluminio": '<i class="fas fa-sheet-plastic"></i>',
    "Cartón": '<i class="fas fa-box"></i>',
    "Papel": '<i class="fas fa-file-lines"></i>',
    "Electrónicos": '<i class="fas fa-microchip"></i>',
    "Pilas": '<i class="fas fa-battery-full"></i>',
    "Tetrapak": '<i class="fas fa-box-open"></i>',
    "Orgánicos": '<i class="fas fa-leaf"></i>',
    "Aceite vegetal": '<i class="fas fa-droplet"></i>',
    "Ropa": '<i class="fas fa-shirt"></i>',
    "Metales": '<i class="fas fa-hammer"></i>',
    "Baterías": '<i class="fas fa-car-battery"></i>',
    "Neumáticos": '<i class="fas fa-circle-dot"></i>'
};

// Global State
let map, markers = {}, userMarker, currentRoutingControl, userLocation;
let currentUser = null;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    renderPoints();
    setupEventListeners();
    checkExistingSession();
    
    // Initial locate
    setTimeout(obtenerUbicacion, 1000);

    // Handle map resize on layout shifts
    window.addEventListener('resize', () => {
        if (map) map.invalidateSize();
    });

    // Final force for mobile
    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 500);
});

function initMap() {
    map = L.map('map', {
        zoomControl: false 
    }).setView([-22.456, -68.924], 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CartoDB',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    L.control.scale({ metric: true, imperial: false, position: 'topright' }).addTo(map);
    L.control.zoom({ position: 'topright' }).addTo(map);
}

function renderPoints() {
    const list = document.getElementById('pointsList');
    list.innerHTML = '';

    puntosReciclaje.forEach(punto => {
        const markerIcon = L.divIcon({
            html: `<div class="marker-content"><i class="fas fa-recycle"></i></div>`,
            className: 'custom-recycle-marker',
            iconSize: [40, 40],
            popupAnchor: [0, -20]
        });

        const recycleBtnHtml = currentUser ? `
            <button onclick="handleRecycle(${punto.id})" 
                    class="recycle-btn"
                    id="marker-recycle-${punto.id}">
                <i class="fas fa-check-circle"></i> Reciclar aquí (+50 pts)
            </button>
        ` : `<p style="font-size:0.75rem; color:#888; margin-top:10px; text-align:center;">Inicia sesión para reciclar</p>`;

        const marker = L.marker([punto.lat, punto.lng], { icon: markerIcon })
            .bindPopup(`
                <div style="min-width:200px; padding: 5px;">
                    <h4 style="margin: 0 0 8px 0; color: #27ae60;">${punto.nombre}</h4>
                    <p style="font-size: 0.85rem; color: #666; margin-bottom: 8px;">${punto.direccion}</p>
                    <button onclick="iniciarRutaHacia(${punto.lat}, ${punto.lng}, '${punto.nombre}')" 
                            style="background: #f39c12; color: white; border: none; padding: 8px 12px; border-radius: 8px; width: 100%; cursor: pointer; font-weight: bold; margin-bottom: 5px;">
                        <i class="fas fa-directions"></i> Ir ahora
                    </button>
                    ${recycleBtnHtml}
                </div>
            `)
            .addTo(map);

        markers[punto.id] = marker;

        const card = document.createElement('div');
        card.className = 'point-card';
        card.dataset.id = punto.id;
        
        const tags = punto.contenedores.map(c => {
            let colorClass = 'tag-default';
            if (c.includes('Plástico')) colorClass = 'tag-plastic';
            else if (c.includes('Vidrio')) colorClass = 'tag-glass';
            else if (c.includes('Papel') || c.includes('Cartón')) colorClass = 'tag-paper';
            else if (c.includes('Lata') || c.includes('Aluminio') || c.includes('Metales')) colorClass = 'tag-metal';
            else if (c.includes('Electrónico')) colorClass = 'tag-electronic';
            else if (c.includes('Pila')) colorClass = 'tag-battery';
            else if (c.includes('Tetrapak')) colorClass = 'tag-tetra';
            
            return `<span class="container-tag ${colorClass}">${containerIcons[c] || '<i class="fas fa-recycle"></i>'} ${c}</span>`;
        }).join('');

        const cardRecycleBtn = currentUser ? `
            <button class="recycle-btn" onclick="handleRecycle(${punto.id})">
                <i class="fas fa-recycle"></i> Reciclar
            </button>
        ` : '';

        let distText = '-- km';
        if (userLocation) {
            const d = calcularDistancia(userLocation.lat, userLocation.lng, punto.lat, punto.lng);
            distText = `${d.toFixed(1)} km`;
        }

        card.innerHTML = `
            <div class="distance-badge" id="dist-${punto.id}">${distText}</div>
            <div class="point-name">${punto.nombre}</div>
            <div class="point-address"><i class="fas fa-map-marker-alt"></i> ${punto.direccion}</div>
            <div class="containers">${tags}</div>
            <div style="display: flex; gap: 10px; margin-top: 10px;">
                <button class="btn-guide" onclick="iniciarRutaHacia(${punto.lat}, ${punto.lng}, '${punto.nombre}')" style="flex: 1;">
                    <i class="fas fa-directions"></i> Ruta
                </button>
                ${cardRecycleBtn}
            </div>
        `;

        list.appendChild(card);
    });
}

// ------------------------------
// AUTHENTICATION LOGIC
// ------------------------------

function openAuthModal() {
    document.getElementById('authOverlay').classList.add('active');
}

function closeAuthModal() {
    document.getElementById('authOverlay').classList.remove('active');
}

function toggleAuth(mode) {
    if (mode === 'signup') {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('signupForm').style.display = 'block';
    } else {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('signupForm').style.display = 'none';
    }
}

function handleSignup() {
    const user = document.getElementById('signupUser').value;
    const email = document.getElementById('signupEmail').value;
    const pass = document.getElementById('signupPass').value;

    if (!user || !email || !pass) return alert("Por favor completa todos los campos");

    const users = JSON.parse(localStorage.getItem('reciclapp_users') || '[]');
    if (users.find(u => u.email === email)) return alert("El correo ya está registrado");

    const newUser = {
        name: user,
        email: email,
        password: pass,
        points: 0,
        xp: 0,
        recycles: 0,
        history: []
    };

    users.push(newUser);
    localStorage.setItem('reciclapp_users', JSON.stringify(users));
    
    alert("¡Cuenta creada con éxito! Ahora puedes iniciar sesión.");
    toggleAuth('login');
}

function handleLogin() {
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;

    const users = JSON.parse(localStorage.getItem('reciclapp_users') || '[]');
    const found = users.find(u => u.name === user && u.password === pass);

    if (found) {
        currentUser = found;
        localStorage.setItem('reciclapp_session', JSON.stringify(found));
        updateUI();
        closeAuthModal();
        renderPoints(); // Refresh buttons
        showSuccessPop("¡Bienvenido!");
    } else {
        alert("Credenciales incorrectas");
    }
}

function checkExistingSession() {
    const session = localStorage.getItem('reciclapp_session');
    if (session) {
        currentUser = JSON.parse(session);
        updateUI();
    }
}

function logout() {
    localStorage.removeItem('reciclapp_session');
    currentUser = null;
    location.reload();
}

function updateUI() {
    if (!currentUser) return;

    document.getElementById('authTrigger').style.display = 'none';
    document.getElementById('userProfile').style.display = 'flex';
    document.getElementById('displayUsername').innerText = currentUser.name;
    document.querySelector('.avatar').innerText = currentUser.name[0].toUpperCase();

    // Dashboard
    const levelInfo = calculateLevel(currentUser.xp);
    document.getElementById('headerPoints').innerText = currentUser.points;
    document.getElementById('headerLevel').innerText = levelInfo.level;
    
    document.getElementById('dashLevel').innerText = levelInfo.level;
    document.getElementById('statTotalPoints').innerText = currentUser.points;
    document.getElementById('statRecycles').innerText = currentUser.recycles;
    
    document.getElementById('dashXPText').innerText = `${levelInfo.currentXP} / ${levelInfo.nextLevelXP} XP`;
    const xpPercent = (levelInfo.currentXP / levelInfo.nextLevelXP) * 100;
    document.getElementById('dashXPBar').style.width = `${xpPercent}%`;

    // History
    const historyDiv = document.getElementById('activitiesList');
    if (currentUser.history.length > 0) {
        historyDiv.innerHTML = currentUser.history.slice(-3).reverse().map(h => `
            <div style="background:#fff; padding:10px; border-radius:10px; margin-bottom:8px; border-left:4px solid #f39c12">
                <strong>${h.type}</strong><br>
                <small>${h.date} - ${h.location}</small>
            </div>
        `).join('');
    }
}

// ------------------------------
// POINTS SYSTEM LOGIC
// ------------------------------

function calculateLevel(xp) {
    const baseXP = 100;
    const level = Math.floor(xp / baseXP) + 1;
    const currentXP = xp % baseXP;
    return { level, currentXP, nextLevelXP: baseXP };
}

function handleRecycle(puntoId) {
    if (!currentUser) return openAuthModal();

    const punto = puntosReciclaje.find(p => p.id === puntoId);
    
    // Simulate distance check
    let dist = 999;
    if (userLocation) {
        dist = calcularDistancia(userLocation.lat, userLocation.lng, punto.lat, punto.lng);
    }

    if (dist > 0.5) { // 500 meters
        const confirmSim = confirm(`⚠️ Parece que no estás físicamente en ${punto.nombre} (estás a ${dist.toFixed(1)} km). \n\n¿Quieres registrar el reciclaje de todas formas? (Modo Simulación)`);
        if (!confirmSim) return;
    }

    // Update User
    currentUser.points += 50;
    currentUser.xp += 50;
    currentUser.recycles += 1;
    currentUser.history.push({
        type: "Reciclaje Exitoso",
        location: punto.nombre,
        date: new Date().toLocaleDateString()
    });

    // Save to all users list too
    const users = JSON.parse(localStorage.getItem('reciclapp_users') || '[]');
    const idx = users.findIndex(u => u.name === currentUser.name);
    if (idx !== -1) {
        users[idx] = currentUser;
        localStorage.setItem('reciclapp_users', JSON.stringify(users));
    }
    localStorage.setItem('reciclapp_session', JSON.stringify(currentUser));

    showSuccessPop("+50 XP");
    updateUI();
    
    // Animate header points
    const ptsHeader = document.getElementById('headerPoints');
    ptsHeader.classList.remove('points-updated');
    void ptsHeader.offsetWidth; // Trigger reflow
    ptsHeader.classList.add('points-updated');
    
    // Effect
    map.closePopup();
    
    // On mobile, switch to user tab to see progress
    if (window.innerWidth < 768) {
        switchSidebarTab('user');
    }
}

function showSuccessPop(text) {
    const pop = document.createElement('div');
    pop.className = 'points-pop';
    pop.innerText = text;
    pop.style.left = '50%';
    pop.style.top = '50%';
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1200);
}

// ------------------------------
// UI & MAP HELPERS
// ------------------------------

function switchSidebarTab(tab) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    if (tab === 'points') {
        document.getElementById('pointsTab').classList.add('active');
        document.getElementById('tabPointsBtn').classList.add('active');
    } else {
        document.getElementById('userTab').classList.add('active');
        document.getElementById('tabUserBtn').classList.add('active');
    }
}

function setupEventListeners() {
    // Scroll handling or other listeners can go here
    document.getElementById('gpsLocateBtn').addEventListener('click', obtenerUbicacion);
}

function obtenerUbicacion() {
    const statusMsg = document.getElementById('statusMsg');
    statusMsg.innerText = "Localizando...";

    if (!navigator.geolocation) {
        statusMsg.innerText = "GPS no disponible";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            userLocation = { lat: latitude, lng: longitude };

            if (!userMarker) {
                const userIcon = L.divIcon({
                    html: '<div style="background:rgba(52, 152, 219, 0.2); width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; border: 2px solid #3498db;"><div style="background:#3498db; width:12px; height:12px; border-radius:50%; border:2px solid white; box-shadow:0 0 10px rgba(0,0,0,0.3);"></div></div>',
                    className: 'user-marker',
                    iconSize: [40, 40]
                });
                userMarker = L.marker([latitude, longitude], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
            } else {
                userMarker.setLatLng([latitude, longitude]);
            }

            map.flyTo([latitude, longitude], 15);
            statusMsg.innerText = currentUser ? "GPS Calibrado ✅" : "Regístrate para ganar puntos";
            actualizarDistancias();
        },
        (err) => {
            statusMsg.innerText = "Usa el GPS para ganar puntos";
            userLocation = { lat: -22.456, lng: -68.924 };
            actualizarDistancias();
        },
        { enableHighAccuracy: true }
    );
}

function calcularDistancia(lat1, lon1, lat2, lon2) {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; 
}

function actualizarDistancias() {
    if (!userLocation) return;
    puntosReciclaje.forEach(punto => {
        const d = calcularDistancia(userLocation.lat, userLocation.lng, punto.lat, punto.lng);
        const badge = document.getElementById(`dist-${punto.id}`);
        if (badge) {
            badge.innerText = `${d.toFixed(1)} km`;
            if (d < 1) badge.style.background = '#27ae60';
            else if (d < 3) badge.style.background = '#f39c12';
            else badge.style.background = '#e67e22';
        }
    });
}

function iniciarRutaHacia(destLat, destLng, nombre) {
    if (!userLocation) {
        alert("Primero activa tu ubicación GPS.");
        obtenerUbicacion();
        return;
    }

    if (currentRoutingControl) {
        map.removeControl(currentRoutingControl);
    }

    document.getElementById('statusMsg').innerHTML = `Ruta hacia: <strong>${nombre}</strong>`;

    currentRoutingControl = L.Routing.control({
        waypoints: [
            L.latLng(userLocation.lat, userLocation.lng),
            L.latLng(destLat, destLng)
        ],
        lineOptions: {
            styles: [{ color: '#f39c12', weight: 6, opacity: 0.8 }]
        },
        router: L.Routing.osrmv1({
            serviceUrl: 'https://router.project-osrm.org/route/v1'
        }),
        show: false,
        addWaypoints: false,
        routeWhileDragging: false,
        fitSelectedRoutes: true
    }).addTo(map);

    currentRoutingControl.on('routesfound', function(e) {
        const routes = e.routes[0].summary;
        const km = (routes.totalDistance / 1000).toFixed(1);
        const mins = Math.round(routes.totalTime / 60);
        document.getElementById('statusMsg').innerHTML = `<i class="fas fa-car"></i> ${km} km | <i class="fas fa-clock"></i> ${mins} min`;
    });
}

// Global Exports
window.iniciarRutaHacia = iniciarRutaHacia;
window.handleRecycle = handleRecycle;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.toggleAuth = toggleAuth;
window.handleSignup = handleSignup;
window.handleLogin = handleLogin;
window.logout = logout;
window.switchSidebarTab = switchSidebarTab;
window.toggleTab = (tab) => switchSidebarTab(tab);
