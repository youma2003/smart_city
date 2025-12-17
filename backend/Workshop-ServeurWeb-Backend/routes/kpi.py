from flask import Blueprint, jsonify
from models import mysql

kpi_bp = Blueprint('kpi', __name__)

@kpi_bp.route('/kpi', methods=['GET'])
def get_kpi():
    cursor = mysql.connection.cursor()

    # Capteurs
    cursor.execute("SELECT COUNT(*) as c FROM capteurs")
    total_sensors = cursor.fetchone()['c']

    cursor.execute("SELECT COUNT(*) as c FROM capteurs WHERE statut='active'")
    active_sensors = cursor.fetchone()['c']

    cursor.execute("SELECT COUNT(*) as c FROM capteurs WHERE statut='maintenance'")
    maintenance_sensors = cursor.fetchone()['c']

    cursor.execute("SELECT COUNT(*) as c FROM capteurs WHERE statut='offline'")
    offline_sensors = cursor.fetchone()['c']

    # Moyenne AQI (exemple pour capteurs air_quality)
    cursor.execute("SELECT AVG(value) as avg_val FROM capteurs WHERE type='air_quality' AND statut='active'")
    average_aqi = cursor.fetchone()['avg_val'] or 0

    # Véhicules
    cursor.execute("SELECT COUNT(*) as c FROM vehicules")
    total_vehicles = cursor.fetchone()['c']

    cursor.execute("SELECT COUNT(*) as c FROM vehicules WHERE type!='offline'")
    active_vehicles = cursor.fetchone()['c']

    # Total CO2 économisé
    cursor.execute("SELECT SUM(co2_sauve) as s FROM vehicules")
    total_co2_saved = cursor.fetchone()['s'] or 0

    cursor.close()
    return jsonify({
        "totalSensors": total_sensors,
        "activeSensors": active_sensors,
        "maintenanceSensors": maintenance_sensors,
        "offlineSensors": offline_sensors,
        "averageAqi": round(average_aqi),
        "totalVehicles": total_vehicles,
        "activeVehicles": active_vehicles,
        "totalCo2Saved": float(total_co2_saved)
    })
