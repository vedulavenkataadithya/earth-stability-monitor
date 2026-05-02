

const COUNTRY_DATA = {
    "United States": { fossil: 60, renewable: 25, nuclear: 15 },
    "China": { fossil: 68, renewable: 25, nuclear: 7 },
    "India": { fossil: 74, renewable: 23, nuclear: 3 },
    "Germany": { fossil: 45, renewable: 50, nuclear: 5 },
    "France": { fossil: 30, renewable: 30, nuclear: 40 },
    "Brazil": { fossil: 40, renewable: 55, nuclear: 5 },
    "Canada": { fossil: 35, renewable: 50, nuclear: 15 },
    "Japan": { fossil: 70, renewable: 20, nuclear: 10 },
    "Russia": { fossil: 75, renewable: 15, nuclear: 10 },
    "Saudi Arabia": { fossil: 90, renewable: 10, nuclear: 0 }
};


function calculateStabilityScore(country) {
    if (!country) return -100;

    return (
        country.renewable * 1.3 +
        country.nuclear * 0.7 -
        country.fossil * 1.4
    );
}

function getCountryColor(countryName) {
    const data = COUNTRY_DATA[countryName];
    const score = calculateStabilityScore(data);

    if (score > 25) return "#22c55e";   // stable
    if (score > 5) return "#facc15";    // moderate
    return "#ef4444";                   // stressed
}



function renderCountryPanel(countryName) {
    const data = COUNTRY_DATA[countryName];
    const panel = document.getElementById("panel");

    if (!data) {
        panel.innerHTML = `
            <div class="value">${countryName}</div>
            <div class="small">No dataset available</div>
        `;
        return;
    }

    const score = calculateStabilityScore(data).toFixed(1);

    panel.innerHTML = `
        <div class="value">${countryName}</div>
        <div class="small">Stability Score: ${score}</div>

        <div class="value">🌱 Renewable: ${data.renewable}%</div>
        <div class="value">⛽ Fossil: ${data.fossil}%</div>
        <div class="value">⚛️ Nuclear: ${data.nuclear}%</div>
    `;
}

function renderRankingList() {
    const ranking = Object.entries(COUNTRY_DATA)
        .map(([name, data]) => ({
            name,
            score: calculateStabilityScore(data)
        }))
        .sort((a, b) => b.score - a.score);

    const html = ranking
        .map(item => {
            return `
                <div class="rank">
                    ${item.name}
                    <span class="small">${item.score.toFixed(1)}</span>
                </div>
            `;
        })
        .join("");

    document.getElementById("ranking").innerHTML = html;
}



function initializeMap() {
    const map = L.map("map").setView([20, 0], 2);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    fetch("https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json")
        .then(res => res.json())
        .then(geoData => {

            L.geoJSON(geoData, {
                style: feature => {
                    const name = feature.properties.name;

                    return {
                        fillColor: getCountryColor(name),
                        color: "#0b1220",
                        weight: 1,
                        fillOpacity: 0.75
                    };
                },

                onEachFeature: (feature, layer) => {
                    layer.on("click", () => {
                        renderCountryPanel(feature.properties.name);
                    });
                }
            }).addTo(map);

        });
}



function initApp() {
    renderRankingList();
    initializeMap();
}

initApp();
