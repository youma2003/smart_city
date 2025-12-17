from flask import Blueprint, jsonify
from models import mysql
from datetime import datetime, timedelta

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/polluted-zones', methods=['GET'])
def get_polluted_zones():
    """Get most polluted zones in the last 24 hours"""
    cursor = mysql.connection.cursor()
    
    # Get air quality sensors with highest pollution values (current readings)
    cursor.execute("""
        SELECT zone, avg_pollution, sensor_count, max_pollution, min_pollution
        FROM vw_polluted_zones
        ORDER BY avg_pollution DESC
        LIMIT 10
    """)
    
    zones = cursor.fetchall()
    cursor.close()
    
    return jsonify([{
        'zone': z['zone'],
        'avgPollution': float(z['avg_pollution']) if z['avg_pollution'] else 0,
        'sensorCount': z['sensor_count'],
        'maxPollution': float(z['max_pollution']) if z['max_pollution'] else 0,
        'minPollution': float(z['min_pollution']) if z['min_pollution'] else 0
    } for z in zones])


@analytics_bp.route('/sensor-availability', methods=['GET'])
def get_sensor_availability():
    """Get sensor availability rate by district"""
    cursor = mysql.connection.cursor()
    
    cursor.execute("""
        SELECT district, total_sensors, active_sensors, availability_rate
        FROM vw_sensor_availability
        ORDER BY district
    """)
    
    districts = cursor.fetchall()
    cursor.close()
    
    return jsonify([{
        'district': d['district'],
        'totalSensors': d['total_sensors'],
        'activeSensors': d['active_sensors'],
        'availabilityRate': round((d['active_sensors'] / d['total_sensors']) * 100, 2) if d['total_sensors'] > 0 else 0
    } for d in districts])


@analytics_bp.route('/top-citizens', methods=['GET'])
def get_top_citizens():
    """Get most engaged citizens in carbon reduction"""
    cursor = mysql.connection.cursor()
    
    cursor.execute("""
        SELECT id, nom, prenom, score_engagement, preferences_mobilite, adresse
        FROM vw_top_citizens
        ORDER BY score_engagement DESC
        LIMIT 20
    """)
    
    citizens = cursor.fetchall()
    cursor.close()
    
    return jsonify([{
        'id': c['id'],
        'name': f"{c['prenom']} {c['nom']}",
        'engagementScore': c['score_engagement'],
        'mobilityPreferences': c['preferences_mobilite'],
        'address': c['adresse']
    } for c in citizens])


@analytics_bp.route('/predictive-interventions', methods=['GET'])
def get_predictive_interventions():
    """Get predicted interventions for the last 90 days with economic impact"""
    cursor = mysql.connection.cursor()
    
    # Get interventions from the last 90 days to ensure the dashboard always has data
    cursor.execute("""
        SELECT 
            i.id,
            i.nature,
            i.date_heure,
            i.duree,
            i.cout,
            i.impact_co2,
            c.uuid as sensor_id,
            c.type as sensor_type,
            c.localisation,
            t.nom as technician_name,
            t.prenom as technician_firstname
        FROM interventions i
        JOIN capteurs c ON i.capteur_id = c.id
        JOIN techniciens t ON i.technicien_id = t.id
        WHERE i.date_heure >= CURRENT_DATE - INTERVAL '90 days'
        ORDER BY i.date_heure DESC
    """)
    
    interventions = cursor.fetchall()
    
    # Calculate totals on the same time window
    cursor.execute("""
        SELECT predictive_count, predictive_total_cost, predictive_total_co2
        FROM vw_predictive_interventions_summary
    """)
    summary_view = cursor.fetchone()

    total_interventions = summary_view['predictive_count'] if summary_view else 0
    total_cost = float(summary_view['predictive_total_cost']) if summary_view and summary_view['predictive_total_cost'] else 0
    total_co2 = float(summary_view['predictive_total_co2']) if summary_view and summary_view['predictive_total_co2'] else 0

    cursor.close()
    
    return jsonify({
        'summary': {
            'totalInterventions': total_interventions,
            'totalCost': total_cost,
            'totalDuration': sum(i['duree'] for i in interventions) if interventions else 0,
            'totalCo2Impact': total_co2
        },
        'interventions': [{
            'id': i['id'],
            'nature': i['nature'],
            'date': i['date_heure'].isoformat() if i['date_heure'] else None,
            'duration': i['duree'],
            'cost': float(i['cout']) if i['cout'] else 0,
            'co2Impact': float(i['impact_co2']) if i['impact_co2'] else 0,
            'sensor': {
                'id': i['sensor_id'],
                'type': i['sensor_type'],
                'location': i['localisation']
            },
            'technician': f"{i['technician_firstname']} {i['technician_name']}"
        } for i in interventions]
    })


@analytics_bp.route('/best-vehicle-routes', methods=['GET'])
def get_best_vehicle_routes():
    """Get autonomous vehicle routes with highest CO2 reduction"""
    cursor = mysql.connection.cursor()
    
    cursor.execute("""
        SELECT id, origine, destination, duree, economie_co2, plaque, vehicle_type, energie_utilisee
        FROM vw_vehicle_routes_efficiency
        ORDER BY economie_co2 DESC
        LIMIT 20
    """)
    
    routes = cursor.fetchall()
    
    # Calculate summary
    cursor.execute("""
        SELECT 
            COUNT(*) as total_routes,
            SUM(economie_co2) as total_co2_saved,
            AVG(economie_co2) as avg_co2_saved,
            SUM(duree) as total_duration
        FROM trajets
    """)
    
    summary = cursor.fetchone()
    cursor.close()
    
    return jsonify({
        'summary': {
            'totalRoutes': summary['total_routes'],
            'totalCo2Saved': float(summary['total_co2_saved']) if summary['total_co2_saved'] else 0,
            'avgCo2Saved': float(summary['avg_co2_saved']) if summary['avg_co2_saved'] else 0,
            'totalDuration': summary['total_duration'] if summary['total_duration'] else 0
        },
        'routes': [{
            'id': r['id'],
            'origin': r['origine'],
            'destination': r['destination'],
            'duration': r['duree'],
            'co2Saved': float(r['economie_co2']) if r['economie_co2'] else 0,
            'vehicle': {
                'plate': r['plaque'],
                'type': r['vehicle_type'],
                'energyUsed': float(r['energie_utilisee']) if r['energie_utilisee'] else 0
            }
        } for r in routes]
    })
