import pg8000.dbapi
from flask import g

class DictCursor:
    def __init__(self, cursor):
        self._cursor = cursor
    
    def __getattr__(self, name):
        return getattr(self._cursor, name)

    def execute(self, query, args=None):
        if args is None:
            return self._cursor.execute(query)
        return self._cursor.execute(query, args)

    def fetchone(self):
        row = self._cursor.fetchone()
        if row is None: return None
        cols = [d[0] for d in self._cursor.description]
        return dict(zip(cols, row))

    def fetchall(self):
        rows = self._cursor.fetchall()
        cols = [d[0] for d in self._cursor.description]
        return [dict(zip(cols, row)) for row in rows]
    
    def close(self):
        self._cursor.close()

class ConnectionWrapper:
    def __init__(self, conn):
        self._conn = conn
    
    def cursor(self):
        return DictCursor(self._conn.cursor())
    
    def commit(self):
        self._conn.commit()
    
    def close(self):
        self._conn.close()
    
    def rollback(self):
        self._conn.rollback()

class PostgresDB:
    def __init__(self, app=None):
        self.app = app
        if app is not None:
            self.init_app(app)

    def init_app(self, app):
        self.app = app
        app.teardown_appcontext(self.teardown)

    def connect(self):
        print(f"DEBUG: Connecting to {self.app.config['PG_HOST']} user={self.app.config['PG_USER']} db={self.app.config['PG_DB']}")
        conn = pg8000.dbapi.connect(
            user=self.app.config['PG_USER'],
            password=self.app.config['PG_PASSWORD'],
            host=self.app.config['PG_HOST'],
            database=self.app.config['PG_DB'],
            port=self.app.config.get('PG_PORT', 5432)
        )
        return ConnectionWrapper(conn)

    @property
    def connection(self):
        if 'db_conn' not in g:
            g.db_conn = self.connect()
        return g.db_conn

    def teardown(self, exception):
        db_conn = g.pop('db_conn', None)
        if db_conn is not None:
            db_conn.close()

mysql = PostgresDB()
