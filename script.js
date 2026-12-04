
const locations = [
    [17.3850, 78.4867],
    [17.3860, 78.4875],
    [17.3870, 78.4885],
    [17.3880, 78.4890],
    [17.3890, 78.4900]
];

let currentIndex = 0;
let simulationTimer = null;
let totalDistance = 0;

// Create map
const map = L.map('map').setView(locations[0], 15);

// Load map tiles
L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    {
        attribution: 'Tiles &copy; Esri'
    }
).addTo(map);

// GPS Marker
const marker = L.marker(locations[0]).addTo(map);

// Route line
const routeLine = L.polyline([], {
    color: 'blue',
    weight: 4
}).addTo(map);

// Location History
const historyBody = document.getElementById("historyBody");

function addHistory(latitude, longitude) {

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${historyBody.rows.length + 1}</td>
        <td>${latitude.toFixed(4)}</td>
        <td>${longitude.toFixed(4)}</td>
    `;

    historyBody.appendChild(row);
}

// Haversine distance calculation
function calculateDistance(point1, point2) {

    const R = 6371000;

    const lat1 = point1[0] * Math.PI / 180;
    const lat2 = point2[0] * Math.PI / 180;

    const dLat = lat2 - lat1;
    const dLon = (point2[1] - point1[1]) * Math.PI / 180;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

// Display distance
function updateDistanceDisplay() {

    const distanceElement = document.getElementById("distance");

    if (totalDistance >= 1000) {
        distanceElement.innerText =
            "Total Distance: " + (totalDistance / 1000).toFixed(2) + " km";
    } else {
        distanceElement.innerText =
            "Total Distance: " + totalDistance.toFixed(2) + " m";
    }
}

// Start Simulation
function startSimulation() {

    if (simulationTimer !== null) {
        return;
    }

    // Reset simulation after completion
    if (currentIndex >= locations.length) {

        currentIndex = 0;
        totalDistance = 0;

        routeLine.setLatLngs([]);
        historyBody.innerHTML = "";

        marker.setLatLng(locations[0]);
        map.setView(locations[0], 15);

        document.getElementById("latitude").innerText =
            "Latitude: 17.3850";

        document.getElementById("longitude").innerText =
            "Longitude: 78.4867";

        updateDistanceDisplay();
    }

    document.getElementById("status").innerText = "Status: Moving";

    simulationTimer = setInterval(() => {

        if (currentIndex >= locations.length) {

            clearInterval(simulationTimer);
            simulationTimer = null;

            document.getElementById("status").innerText =
                "Status: Route Completed";

            return;
        }

        const position = locations[currentIndex];

        // Calculate distance from previous GPS point
        if (currentIndex > 0) {
            totalDistance += calculateDistance(
                locations[currentIndex - 1],
                position
            );
        }

        // Move marker
        marker.setLatLng(position);
        map.panTo(position);
        routeLine.addLatLng(position);

        // Update coordinates
        document.getElementById("latitude").innerText =
            "Latitude: " + position[0].toFixed(4);

        document.getElementById("longitude").innerText =
            "Longitude: " + position[1].toFixed(4);

        // Record history
        addHistory(position[0], position[1]);

        // Update distance
        updateDistanceDisplay();

        currentIndex++;

    }, 2000);
}

// Stop Simulation
function stopSimulation() {

    if (simulationTimer !== null) {
        clearInterval(simulationTimer);
        simulationTimer = null;
    }

    if (currentIndex < locations.length) {
        document.getElementById("status").innerText =
            "Status: Stationary";
    }
}
