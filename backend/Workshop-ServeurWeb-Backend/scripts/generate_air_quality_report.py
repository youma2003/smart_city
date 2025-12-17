import json
import os
from datetime import datetime

import pg8000

DB_CONFIG = {
    "host": os.environ.get("PG_HOST", "localhost"),
    "user": os.environ.get("PG_USER", "postgres"),
    "password": os.environ.get("PG_PASSWORD", "mlika"),
    "database": os.environ.get("PG_DB", "smart_city"),
    "port": int(os.environ.get("PG_PORT", 5432)),
}

REPORTS_DIR = os.path.join(os.path.dirname(__file__), "reports")


def fetch_pollution_summary():
    conn = pg8000.dbapi.connect(**DB_CONFIG)
    cursor = conn.cursor()
    cursor.execute(
        """
        SELECT zone, avg_pollution, sensor_count, max_pollution, min_pollution
        FROM vw_polluted_zones
        ORDER BY avg_pollution DESC
        """
    )
    rows = cursor.fetchall()
    cols = [desc[0] for desc in cursor.description]
    cursor.close()
    conn.close()
    return [dict(zip(cols, row)) for row in rows]


def generate_report():
    os.makedirs(REPORTS_DIR, exist_ok=True)
    data = {
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "polluted_zones": fetch_pollution_summary(),
    }
    report_path = os.path.join(REPORTS_DIR, f"air_quality_report_{datetime.utcnow().strftime('%Y%m%d')}.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"✅ Air quality report generated: {report_path}")


if __name__ == "__main__":
    generate_report()
