// script.js (minimal, robust, backward-compatible)
document.addEventListener("DOMContentLoaded", () => {
  // -- Dark mode toggle (works if a button with id="dark-toggle" exists) --
  const darkToggle = document.getElementById("dark-toggle");
  if (darkToggle) {
    darkToggle.addEventListener("click", () => {
      document.documentElement.classList.toggle("dark");
      localStorage.setItem(
        "theme",
        document.documentElement.classList.contains("dark") ? "dark" : "light"
      );
    });
  }
  // apply saved theme (if any)
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.classList.add("dark");
  }

  // Utility: safe fetch wrapper
  async function safeFetch(url, opts = {}) {
    try {
      const res = await fetch(url, opts);
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      // Fail silently (so UI doesn't break if backend missing)
      console.warn("fetch error", url, err);
      return null;
    }
  }

  // ---------- USER: Plan Trip support ----------
  // 1) If there is a <form id="trip-form"> use that (backwards)
  const tripForm = document.getElementById("trip-form");
  if (tripForm) {
    tripForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const origin = document.getElementById("origin")?.value || "";
      const destination = document.getElementById("destination")?.value || "";
      const data = await safeFetch("/plan-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ origin, destination }),
      });
      if (data && data.route) alert(`Trip planned: ${data.route}`);
      else alert("Trip planned (demo).");
    });
  } else {
    // 2) or handle a single-plan button with id="plan-trip-btn"
    const planBtn = document.getElementById("plan-trip-btn");
    if (planBtn) {
      planBtn.addEventListener("click", async () => {
        const origin = document.getElementById("origin")?.value || "";
        const destination = document.getElementById("destination")?.value || "";
        const data = await safeFetch("/plan-trip", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ origin, destination }),
        });
        if (data && data.route) alert(`Trip planned: ${data.route}`);
        else alert("Trip planned (demo).");
      });
    }
  }

  // ---------- USER: Alerts auto-load if alerts-list present ----------
  const alertsList = document.getElementById("alerts-list");
  async function loadAlerts() {
    if (!alertsList) return;
    const data = await safeFetch("/alerts");
    alertsList.innerHTML = "";
    if (data && data.alerts && data.alerts.length) {
      data.alerts.forEach((a) => {
        const li = document.createElement("li");
        li.textContent = a;
        alertsList.appendChild(li);
      });
    } else {
      // keep existing items if fetch fails; or show a small note
      const li = document.createElement("li");
      li.textContent = "No new alerts (demo).";
      alertsList.appendChild(li);
    }
  }
  loadAlerts(); // auto load on page open

  // ---------- USER: Track Buses (auto-update the map placeholder if present) ----------
  const mapPlaceholder = document.getElementById("map-placeholder");
  async function loadTrackBuses() {
    if (!mapPlaceholder) return;
    const data = await safeFetch("/track-buses");
    if (data && data.locations) {
      mapPlaceholder.innerText = "Buses at: " + data.locations.join(", ");
    } else {
      // if backend missing, keep placeholder text
      // no change to visuals
    }
  }
  loadTrackBuses();

  // ---------- DRIVER: start/end/alert ----------
  const startBtn = document.getElementById("start-trip");
  if (startBtn) {
    startBtn.addEventListener("click", async () => {
      const data = await safeFetch("/driver/start", { method: "POST" });
      alert((data && data.message) || "Trip started (demo).");
    });
  }

  const endBtn = document.getElementById("end-trip");
  if (endBtn) {
    endBtn.addEventListener("click", async () => {
      const data = await safeFetch("/driver/end", { method: "POST" });
      alert((data && data.message) || "Trip ended (demo).");
    });
  }

  // emergency alert button (if present)
  const sendAlertBtn = document.getElementById("send-alert");
  if (sendAlertBtn) {
    sendAlertBtn.addEventListener("click", async () => {
      const data = await safeFetch("/driver/alert", { method: "POST" });
      alert((data && data.message) || "Emergency alert sent (demo).");
    });
  }

  // ---------- ADMIN: auto load analytics & system alerts if placeholders exist ----------
  const chartsPlaceholder = document.getElementById("charts-placeholder");
  (async function loadAnalytics() {
    if (!chartsPlaceholder) return;
    const data = await safeFetch("/admin/analytics");
    if (data) {
      chartsPlaceholder.innerText = `Trips: ${data.trips ?? "N/A"}, Active Vehicles: ${data.vehicles ?? "N/A"}`;
    } else {
      chartsPlaceholder.innerText = "[Analytics (demo)]";
    }
  })();

  const sysAlertsList = document.getElementById("sys-alerts-list");
  (async function loadSysAlerts() {
    if (!sysAlertsList) return;
    const data = await safeFetch("/admin/alerts");
    sysAlertsList.innerHTML = "";
    if (data && data.alerts && data.alerts.length) {
      data.alerts.forEach((a) => {
        const li = document.createElement("li");
        li.textContent = a;
        sysAlertsList.appendChild(li);
      });
    } else {
      const li = document.createElement("li");
      li.textContent = "No system alerts (demo).";
      sysAlertsList.appendChild(li);
    }
  })();

  
});

document.addEventListener("DOMContentLoaded", function () {
  const map = L.map("map").setView([20.5937, 78.9629], 5); // fallback center

  // Base map layer
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  let userMarker = null;

  // ✅ Track user location continuously & auto-follow
  if (navigator.geolocation) {
    navigator.geolocation.watchPosition(
      function (position) {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        if (!userMarker) {
          // First time: create marker
          userMarker = L.marker([lat, lng]).addTo(map)
            .bindPopup("📍 You are here")
            .openPopup();
        } else {
          // Update marker position
          userMarker.setLatLng([lat, lng]);
        }

        // Always recenter the map
        map.setView([lat, lng], 16);
      },
      function (error) {
        console.warn("Geolocation error:", error.message);
        alert("Could not get your live location.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
      }
    );
  } else {
    alert("Geolocation is not supported by your browser.");
  }
});
// Admin map init
document.addEventListener("DOMContentLoaded", () => {
  const mapContainer = document.getElementById("admin-map");
  if (mapContainer) {
    const adminMap = L.map("admin-map").setView([12.9716, 77.5946], 12); // Bangalore center

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(adminMap);

    // Example: 3 dummy buses
    const buses = [
      { id: "#12", lat: 12.9716, lng: 77.5946 },
      { id: "#15", lat: 12.9816, lng: 77.6046 },
      { id: "#20", lat: 12.9616, lng: 77.5846 }
    ];

    buses.forEach(bus => {
      L.marker([bus.lat, bus.lng])
        .addTo(adminMap)
        .bindPopup(`Bus ${bus.id}`);
    });
  }
});
// Driver live map
document.addEventListener("DOMContentLoaded", () => {
  const driverMapContainer = document.getElementById("driver-map");
  if (driverMapContainer) {
    const driverMap = L.map("driver-map").setView([12.9716, 77.5946], 13); // default Bangalore

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(driverMap);

    const driverMarker = L.marker([12.9716, 77.5946]).addTo(driverMap)
      .bindPopup("You are here")
      .openPopup();

  // Track live location
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(
        pos => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          driverMarker.setLatLng([lat, lng]);
          driverMap.setView([lat, lng], 15);
        },
        err => {
          console.error("Geolocation error:", err);
        },
        { enableHighAccuracy: true }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  }
});
