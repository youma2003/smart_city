import subprocess
import sys
from pathlib import Path

from flask import Blueprint, jsonify
from models import mysql

etl_bp = Blueprint('etl', __name__)


@etl_bp.route('/run', methods=['POST'])
def run_etl():
    """Trigger periodic ETL job that regenerates the air quality report."""
    # health check to ensure DB reachable before running ETL
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT 1")
    cursor.close()

    script_path = Path(__file__).resolve().parent.parent / 'scripts' / 'generate_air_quality_report.py'
    subprocess.run([sys.executable, str(script_path)], check=True)

    return jsonify({"status": "ETL completed"})
