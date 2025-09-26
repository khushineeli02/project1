from flask import Flask, jsonify, request, send_from_directory, render_template
import os

app = Flask(__name__, static_folder='.', template_folder='.')

# Serve the HTML files directly (no template changes required).
@app.route("/")
def index():
    return send_from_directory('.', 'index.html')

@app.route("/user.html")
def user_html():
    return send_from_directory('.', 'user.html')

@app.route("/driver.html")
def driver_html():
    return send_from_directory('.', 'driver.html')

@app.route("/admin.html")
def admin_html():
    return send_from_directory('.', 'admin.html')

# ---------- API endpoints (demo responses) ----------
@app.route("/plan-trip", methods=["POST"])
def plan_trip():
    data = request.get_json() or {}
    o = data.get("origin", "Origin")
    d = data.get("destination", "Destination")
    return jsonify({"route": f"{o} → {d} via Main Road"})

@app.route("/track-buses")
def track_buses():
    return jsonify({"locations": ["Stop A", "Stop B", "Central Station"]})

@app.route("/alerts")
def alerts():
    return jsonify({"alerts": ["Accident on Route 5", "Bus 21 delayed 10 mins"]})

@app.route("/driver/start", methods=["POST"])
def driver_start():
    return jsonify({"message": "Trip started ✅"})

@app.route("/driver/end", methods=["POST"])
def driver_end():
    return jsonify({"message": "Trip ended ✅"})

@app.route("/driver/alert", methods=["POST"])
def driver_alert():
    return jsonify({"message": "Alert sent to passengers 🚨"})

@app.route("/admin/analytics")
def admin_analytics():
    return jsonify({"trips": 120, "vehicles": 15})

@app.route("/admin/alerts")
def admin_alerts():
    return jsonify({"alerts": ["System maintenance at midnight", "2 drivers late today"]})

if __name__ == "__main__":
    # run on 0.0.0.0:5000
    app.run(debug=True)
