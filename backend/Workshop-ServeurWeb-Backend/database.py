from models.db import mysql

def init_db(app):
    app.config['PG_HOST'] = 'localhost'
    app.config['PG_USER'] = 'postgres'
    app.config['PG_PASSWORD'] = 'mlika' 
    app.config['PG_DB'] = 'smart_city'
    app.config['PG_PORT'] = 5432
    mysql.init_app(app)
