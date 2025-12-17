from flask import Flask
from database import init_db

# Import des blueprints
from routes.capteurs import capteurs_bp
from routes.proprietaires import proprietaires_bp
from routes.techniciens import techniciens_bp
from routes.interventions import interventions_bp
from routes.citoyens import citoyens_bp
from routes.vehicules import vehicules_bp
from routes.trajets import trajets_bp
from routes.kpi import kpi_bp
from routes.analytics import analytics_bp
from seed import seed_data
from flask_cors import CORS

app = Flask(__name__)
CORS(app) # Enable CORS for all routes


# Initialiser MySQL
init_db(app)

from models.db import mysql

with app.app_context():
    # Initialize Schema
    try:
        with open('schema.sql', 'r', encoding='utf-8') as f:
            sql_text = f.read()
            # Remove single-line comments to avoid skipping valid statements when splitting
            lines = [line for line in sql_text.splitlines() if not line.strip().startswith('--')]
            filtered_sql = '\n'.join(lines)
            statements = [stmt.strip() for stmt in filtered_sql.split(';') if stmt.strip()]
            cursor = mysql.connection.cursor()
            cursor.execute("DROP SCHEMA IF EXISTS public CASCADE")
            cursor.execute("CREATE SCHEMA public")
            cursor.execute("SET search_path TO public")
            for stmt in statements:
                cursor.execute(stmt)
            mysql.connection.commit()
            cursor.close()
            print("✅ Schema initialized")
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"⚠️ Error initializing schema: {e}")

    seed_data()

# Enregistrer les routes
app.register_blueprint(capteurs_bp, url_prefix='/capteurs')
app.register_blueprint(proprietaires_bp, url_prefix='/proprietaires')
app.register_blueprint(techniciens_bp, url_prefix='/techniciens')
app.register_blueprint(interventions_bp, url_prefix='/interventions')
app.register_blueprint(citoyens_bp, url_prefix='/citoyens')
app.register_blueprint(vehicules_bp, url_prefix='/vehicules')
app.register_blueprint(trajets_bp, url_prefix='/trajets')
app.register_blueprint(kpi_bp)
app.register_blueprint(analytics_bp, url_prefix='/analytics')
# Route de test
@app.route('/')
def home():
    return "Smart City API is running "

if __name__ == '__main__':
    # Lancer le serveur Flask
    app.run(debug=True)
