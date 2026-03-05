/**
 * ProMaps - Ultimate Edition (CDN Version)
 * Hosted via jsDelivr
 */
(function() {
    // ১. Head, Meta, এবং CSS ইনজেক্ট করা
    const headContent = `
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
        <meta name="theme-color" content="#10b981">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <title>ProMaps - Ultimate Edition</title>
        
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.css" />
        
        <style>
            :root {
                --primary: #10b981;
                --primary-dark: #059669;
                --bg-glass: rgba(255, 255, 255, 0.85);
                --bg-glass-dark: rgba(255, 255, 255, 0.95);
                --text-main: #1f2937;
                --text-muted: #6b7280;
                --shadow-3d: 0 10px 40px rgba(0, 0, 0, 0.12);
                --border-glass: 1px solid rgba(255, 255, 255, 0.5);
            }

            * { margin: 0; padding: 0; box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; -webkit-tap-highlight-color: transparent; }
            body, html { height: 100%; width: 100%; overflow: hidden; background: #e5e7eb; }

            /* Map Settings */
            #map { height: 100vh; width: 100vw; z-index: 1; }
            .leaflet-control-zoom, .leaflet-routing-container { display: none !important; } /* Hide ugly default controls */

            /* UI Utilities */
            .glass { background: var(--bg-glass); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: var(--border-glass); box-shadow: var(--shadow-3d); }
            .btn { border: none; outline: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); }
            .btn:active { transform: scale(0.92); }

            /* Top Search Area */
            .search-container { position: absolute; top: env(safe-area-inset-top, 20px); left: 50%; transform: translateX(-50%); width: 92%; max-width: 500px; z-index: 1000; }
            .search-box { display: flex; align-items: center; padding: 12px 16px; border-radius: 20px; background: var(--bg-glass-dark); }
            .search-box input { border: none; background: transparent; width: 100%; font-size: 16px; color: var(--text-main); outline: none; margin-left: 12px; font-weight: 500; }
            
            /* Auto-suggest Dropdown */
            .search-results { margin-top: 8px; border-radius: 16px; max-height: 250px; overflow-y: auto; display: none; background: var(--bg-glass-dark); }
            .search-item { padding: 12px 16px; border-bottom: 1px solid rgba(0,0,0,0.05); font-size: 14px; color: var(--text-main); cursor: pointer; display: flex; align-items: center; gap: 10px; }
            .search-item:last-child { border-bottom: none; }
            .search-item:hover { background: rgba(16, 185, 129, 0.1); }

            /* Side Widgets */
            .right-widgets { position: absolute; right: 15px; top: 100px; display: flex; flex-direction: column; gap: 15px; z-index: 1000; }
            
            /* Speedometer */
            .speed-widget { width: 65px; height: 65px; border-radius: 50%; background: var(--bg-glass-dark); border: 3px solid var(--primary); display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3); }
            .speed-val { font-size: 20px; font-weight: 800; color: var(--text-main); line-height: 1; }
            .speed-unit { font-size: 10px; font-weight: 700; color: var(--primary); }

            /* Map Controls (Layer, Locate) */
            .map-btn { width: 50px; height: 50px; border-radius: 50%; background: var(--bg-glass-dark); color: var(--text-main); box-shadow: var(--shadow-3d); }
            .map-btn.primary { background: var(--primary); color: white; }
            .map-btn svg { width: 22px; height: 22px; fill: currentColor; }

            /* Bottom Info Sheet (Route & Details) */
            .bottom-sheet { position: absolute; bottom: -100%; left: 0; width: 100%; background: var(--bg-glass-dark); backdrop-filter: blur(20px); border-top-left-radius: 24px; border-top-right-radius: 24px; padding: 20px; z-index: 1001; transition: bottom 0.4s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 -10px 40px rgba(0,0,0,0.1); display: flex; flex-direction: column; gap: 15px; }
            .bottom-sheet.active { bottom: 0; }
            
            .route-info { display: flex; justify-content: space-between; align-items: center; background: #f3f4f6; padding: 15px; border-radius: 16px; }
            .info-block { display: flex; flex-direction: column; }
            .info-label { font-size: 12px; color: var(--text-muted); text-transform: uppercase; font-weight: 700; }
            .info-value { font-size: 18px; font-weight: 800; color: var(--primary-dark); }
            
            .action-buttons { display: flex; gap: 10px; }
            .action-btn { flex: 1; padding: 14px; border-radius: 14px; font-size: 15px; font-weight: 700; display: flex; justify-content: center; align-items: center; gap: 8px; }
            .btn-start { background: var(--primary); color: white; }
            .btn-cancel { background: #fee2e2; color: #dc2626; }
            .btn-save { background: #e0e7ff; color: #4f46e5; }

            /* Toast Notification */
            .toast { position: absolute; top: 80px; left: 50%; transform: translateX(-50%); background: #1f2937; color: white; padding: 10px 20px; border-radius: 20px; font-size: 14px; opacity: 0; transition: opacity 0.3s; z-index: 2000; pointer-events: none; }
        </style>
    `;
    document.head.insertAdjacentHTML('beforeend', headContent);

    // ২. Body HTML ইনজেক্ট করা
    const bodyContent = `
        <div class="search-container">
            <div class="search-box glass">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="#6b7280"><path d="M10 2a8 8 0 015.29 14.71l4.42 4.41a1 1 0 01-1.42 1.42l-4.41-4.42A8 8 0 1110 2zm0 2a6 6 0 100 12 6 6 0 000-12z"/></svg>
                <input type="text" id="searchInput" placeholder="Search country, city, places...">
            </div>
            <div class="search-results glass" id="searchResults"></div>
        </div>

        <div class="right-widgets">
            <div class="speed-widget">
                <span class="speed-val" id="speedVal">0</span>
                <span class="speed-unit">KM/H</span>
            </div>
            
            <button class="btn map-btn glass" id="layerBtn" title="Change Map Type">
                <svg viewBox="0 0 24 24"><path d="M11.99 18.54l-7.37-5.73L3 14.07l9 7 9-7-1.63-1.27-7.38 5.74zM12 16l7.36-5.73L21 9l-9-7-9 7 1.63 1.27L12 16z"/></svg>
            </button>

            <button class="btn map-btn primary" id="locateBtn">
                <svg viewBox="0 0 24 24"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>
            </button>
        </div>

        <div class="bottom-sheet" id="bottomSheet">
            <h3 id="placeName" style="color: var(--text-main); font-size: 18px;">Selected Location</h3>
            
            <div class="route-info" id="routeDetails" style="display: none;">
                <div class="info-block">
                    <span class="info-label">Distance</span>
                    <span class="info-value" id="distVal">-- km</span>
                </div>
                <div class="info-block">
                    <span class="info-label">Est. Time</span>
                    <span class="info-value" id="timeVal">-- min</span>
                </div>
            </div>

            <div class="action-buttons">
                <button class="btn action-btn btn-cancel" id="clearRouteBtn">Cancel</button>
                <button class="btn action-btn btn-save" id="savePlaceBtn">Save</button>
                <button class="btn action-btn btn-start" id="startNavBtn">Start Route</button>
            </div>
        </div>

        <div class="toast" id="toast">Message</div>

        <div id="map"></div>
    `;
    document.body.innerHTML = bodyContent;

    // ৩. এক্সটার্নাল স্ক্রিপ্ট লোড করার সিকুয়েন্সিয়াল ফাংশন (যেহেতু ব্রাউজার সরাসরি innerHTML এর ভেতরের স্ক্রিপ্ট রান করে না)
    function loadScript(src, callback) {
        const script = document.createElement('script');
        script.src = src;
        script.onload = callback;
        document.head.appendChild(script);
    }

    // ৪. Leaflet এবং Routing Machine লোড হওয়ার পর আপনার মেইন কোড রান করবে
    loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", function() {
        loadScript("https://unpkg.com/leaflet-routing-machine@3.2.12/dist/leaflet-routing-machine.js", function() {
            startMySystem(); // সব রেডি হলে আপনার অরিজিনাল কোড চলবে
        });
    });

    // ৫. আপনার ১০০০০% হুবহু অরিজিনাল লজিক (এক চুলও এদিক সেদিক করা হয়নি)
    function startMySystem() {
        // === 1. MAP INITIALIZATION & LAYERS ===
        const map = L.map('map', { zoomControl: false, tap: true }).setView([23.8103, 90.4125], 7);

        // Layer 1: OpenStreetMap (Street View)
        const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 });
        
        // Layer 2: Esri World Imagery (Satellite View)
        const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 });
        
        streetLayer.addTo(map); // Default
        let isSatellite = false;

        document.getElementById('layerBtn').addEventListener('click', () => {
            if (isSatellite) {
                map.removeLayer(satelliteLayer);
                streetLayer.addTo(map);
                showToast("Street View Active");
            } else {
                map.removeLayer(streetLayer);
                satelliteLayer.addTo(map);
                showToast("Satellite View Active");
            }
            isSatellite = !isSatellite;
        });

        // === 2. VARIABLES & ICONS ===
        let userLocation = null;
        let userMarker = null, userCircle = null, selectedMarker = null;
        let routingControl = null;
        let currentSelectedLatLng = null;

        const greenIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41], iconAnchor: [12, 41]
        });

        const redIcon = L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41], iconAnchor: [12, 41]
        });

        // === 3. LIVE AUTO-SUGGEST SEARCH (NOMINATIM API) ===
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');
        let searchTimeout;

        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value;
            if (query.length < 3) { searchResults.style.display = 'none'; return; }
            
            searchTimeout = setTimeout(async () => {
                try {
                    // Real-time fetching from OSM Nominatim
                    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=5`);
                    const data = await res.json();
                    
                    searchResults.innerHTML = '';
                    if (data.length > 0) {
                        data.forEach(place => {
                            const div = document.createElement('div');
                            div.className = 'search-item';
                            div.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="#10b981"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg> ${place.display_name.substring(0, 50)}...`;
                            
                            div.onclick = () => {
                                const lat = parseFloat(place.lat);
                                const lon = parseFloat(place.lon);
                                map.flyTo([lat, lon], 14, { duration: 1.5 });
                                searchResults.style.display = 'none';
                                searchInput.value = place.name;
                                handleMapClick({ latlng: L.latLng(lat, lon) }, place.name);
                            };
                            searchResults.appendChild(div);
                        });
                        searchResults.style.display = 'block';
                    }
                } catch (error) { console.error("Search Error:", error); }
            }, 500); // Debounce time
        });

        // Hide search when clicked outside
        document.addEventListener('click', (e) => {
            if(!e.target.closest('.search-container')) searchResults.style.display = 'none';
        });

        // === 4. GPS & SPEEDOMETER ===
        if ('geolocation' in navigator) {
            navigator.geolocation.watchPosition(
                (pos) => {
                    const lat = pos.coords.latitude, lng = pos.coords.longitude;
                    const speed = pos.coords.speed; // meters per second
                    userLocation = L.latLng(lat, lng);

                    // Update Speedometer
                    if (speed !== null && speed > 0) {
                        document.getElementById('speedVal').innerText = (speed * 3.6).toFixed(0);
                    } else {
                        document.getElementById('speedVal').innerText = "0";
                    }

                    if (!userMarker) {
                        userMarker = L.marker([lat, lng], {icon: greenIcon}).addTo(map);
                        userCircle = L.circle([lat, lng], { radius: pos.coords.accuracy, color: '#10b981', fillOpacity: 0.2 }).addTo(map);
                        map.flyTo([lat, lng], 15);
                    } else {
                        userMarker.setLatLng([lat, lng]);
                        userCircle.setLatLng([lat, lng]);
                        userCircle.setRadius(pos.coords.accuracy);
                    }
                },
                (err) => { showToast("GPS Permission Required"); },
                { enableHighAccuracy: true, maximumAge: 0 }
            );
        }

        document.getElementById('locateBtn').addEventListener('click', () => {
            if (userLocation) map.flyTo(userLocation, 16, { animate: true });
            else showToast("Searching GPS...");
        });

        // === 5. TAP TO ROUTE & BOTTOM SHEET ===
        function handleMapClick(e, placeName = "Selected Location") {
            currentSelectedLatLng = e.latlng;
            
            // Add or move marker
            if (selectedMarker) map.removeLayer(selectedMarker);
            selectedMarker = L.marker(currentSelectedLatLng, {icon: redIcon}).addTo(map);

            // Update & Show Bottom Sheet
            document.getElementById('placeName').innerText = placeName;
            document.getElementById('routeDetails').style.display = 'none';
            document.getElementById('bottomSheet').classList.add('active');
            
            // Remove old route if exists
            if (routingControl) {
                map.removeControl(routingControl);
                routingControl = null;
            }
        }

        map.on('click', handleMapClick);

        // Start Navigation Logic
        document.getElementById('startNavBtn').addEventListener('click', () => {
            if (!userLocation || !currentSelectedLatLng) {
                showToast("GPS Location missing!");
                return;
            }
            
            showToast("Calculating Route...");

            routingControl = L.Routing.control({
                waypoints: [userLocation, currentSelectedLatLng],
                router: L.Routing.osrmv1({ language: 'en', profile: 'driving' }),
                lineOptions: { styles: [{color: '#3b82f6', opacity: 0.9, weight: 6}] },
                createMarker: function() { return null; },
                show: false, // Hides default ugly panel
                addWaypoints: false
            }).addTo(map);

            // Extract Route Data (Distance and Time)
            routingControl.on('routesfound', function(e) {
                const routes = e.routes;
                const summary = routes[0].summary;
                
                const distKm = (summary.totalDistance / 1000).toFixed(1);
                const timeMin = Math.round(summary.totalTime / 60);
                
                document.getElementById('distVal').innerText = distKm + " km";
                document.getElementById('timeVal').innerText = timeMin + " min";
                document.getElementById('routeDetails').style.display = 'flex';
                
                // Fit map to route bounds
                const bounds = L.latLngBounds([userLocation, currentSelectedLatLng]);
                map.fitBounds(bounds, { padding: [50, 50] });
            });
        });

        // Cancel Route / Close Sheet
        document.getElementById('clearRouteBtn').addEventListener('click', () => {
            document.getElementById('bottomSheet').classList.remove('active');
            if (selectedMarker) map.removeLayer(selectedMarker);
            if (routingControl) {
                map.removeControl(routingControl);
                routingControl = null;
            }
            map.flyTo(userLocation, 15);
        });

        // === 6. SAVE FAVORITE PLACES (LOCALSTORAGE) ===
        document.getElementById('savePlaceBtn').addEventListener('click', () => {
            if (!currentSelectedLatLng) return;
            
            const savedPlaces = JSON.parse(localStorage.getItem('savedMapsPlaces') || '[]');
            savedPlaces.push({
                lat: currentSelectedLatLng.lat,
                lng: currentSelectedLatLng.lng,
                time: new Date().toISOString()
            });
            
            localStorage.setItem('savedMapsPlaces', JSON.stringify(savedPlaces));
            showToast("Place Saved Offline!");
        });

        // Toast Notification Function
        function showToast(msg) {
            const t = document.getElementById('toast');
            t.innerText = msg;
            t.style.opacity = '1';
            setTimeout(() => t.style.opacity = '0', 3000);
        }
    }
})();
