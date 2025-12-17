-- Tables for Smart City Sousse (PostgreSQL)

DROP TABLE IF EXISTS trajets CASCADE;
DROP TABLE IF EXISTS interventions CASCADE;
DROP TABLE IF EXISTS vehicules CASCADE;
DROP TABLE IF EXISTS capteurs CASCADE;
DROP TABLE IF EXISTS proprietaires CASCADE;
DROP TABLE IF EXISTS techniciens CASCADE;
DROP TABLE IF EXISTS citoyens CASCADE;

CREATE TABLE proprietaires (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    adresse VARCHAR(255),
    telephone VARCHAR(50),
    email VARCHAR(255)
);

CREATE TABLE capteurs (
    id SERIAL PRIMARY KEY,
    uuid VARCHAR(100) UNIQUE NOT NULL,
    type VARCHAR(50) NOT NULL,
    localisation VARCHAR(255),
    statut VARCHAR(50) DEFAULT 'offline',
    proprietaire_id INTEGER REFERENCES proprietaires(id),
    date_installation DATE,
    value FLOAT, 
    latitude FLOAT,
    longitude FLOAT
);

CREATE TABLE techniciens (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    certification VARCHAR(255)
);

CREATE TABLE interventions (
    id SERIAL PRIMARY KEY,
    capteur_id INTEGER REFERENCES capteurs(id),
    technicien_id INTEGER REFERENCES techniciens(id),
    valide_par_id INTEGER, -- Could be a reference to another table or user
    date_heure TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    nature VARCHAR(50),
    duree INTEGER, -- In minutes
    cout DECIMAL(10, 2),
    impact_co2 DECIMAL(10, 2)
);

CREATE TABLE citoyens (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    adresse VARCHAR(255),
    telephone VARCHAR(50),
    email VARCHAR(255),
    score_engagement INTEGER DEFAULT 0,
    preferences_mobilite VARCHAR(100)
);

CREATE TABLE vehicules (
    id SERIAL PRIMARY KEY,
    plaque VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(50),
    energie_utilisee FLOAT,
    co2_sauve FLOAT
);

CREATE TABLE trajets (
    id SERIAL PRIMARY KEY,
    vehicule_id INTEGER REFERENCES vehicules(id),
    origine VARCHAR(255),
    destination VARCHAR(255),
    duree INTEGER, -- In minutes
    economie_co2 FLOAT
);

-- Performance indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_capteurs_type_statut ON capteurs(type, statut);
CREATE INDEX IF NOT EXISTS idx_capteurs_localisation ON capteurs(localisation);
CREATE INDEX IF NOT EXISTS idx_capteurs_date_value ON capteurs(date_installation, value);
CREATE INDEX IF NOT EXISTS idx_citoyens_score ON citoyens(score_engagement DESC);
CREATE INDEX IF NOT EXISTS idx_interventions_date ON interventions(date_heure);
CREATE INDEX IF NOT EXISTS idx_trajets_co2 ON trajets(economie_co2 DESC);

-- Analytical views for business questions
CREATE VIEW vw_polluted_zones AS
SELECT
    localisation AS zone,
    AVG(value) AS avg_pollution,
    COUNT(*) AS sensor_count,
    MAX(value) AS max_pollution,
    MIN(value) AS min_pollution
FROM capteurs
WHERE type = 'air_quality'
  AND statut = 'active'
  AND value IS NOT NULL
GROUP BY localisation;

CREATE VIEW vw_sensor_availability AS
SELECT
    localisation AS district,
    COUNT(*) AS total_sensors,
    SUM(CASE WHEN statut = 'active' THEN 1 ELSE 0 END) AS active_sensors,
    ROUND(CASE WHEN COUNT(*) = 0 THEN 0 ELSE (SUM(CASE WHEN statut = 'active' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*)::NUMERIC) * 100 END, 2) AS availability_rate
FROM capteurs
GROUP BY localisation;

CREATE VIEW vw_top_citizens AS
SELECT
    id,
    nom,
    prenom,
    adresse,
    telephone,
    email,
    score_engagement,
    preferences_mobilite
FROM citoyens;

CREATE VIEW vw_predictive_interventions_summary AS
SELECT
    DATE_TRUNC('month', CURRENT_DATE) AS period_start,
    COUNT(*) FILTER (WHERE nature = 'predictive') AS predictive_count,
    COALESCE(SUM(CASE WHEN nature = 'predictive' THEN cout END), 0) AS predictive_total_cost,
    COALESCE(SUM(CASE WHEN nature = 'predictive' THEN impact_co2 END), 0) AS predictive_total_co2
FROM interventions
WHERE nature = 'predictive'
  AND DATE_TRUNC('month', date_heure) = DATE_TRUNC('month', CURRENT_DATE);

CREATE VIEW vw_vehicle_routes_efficiency AS
SELECT
    t.id,
    t.origine,
    t.destination,
    t.duree,
    t.economie_co2,
    v.plaque,
    v.type AS vehicle_type,
    v.energie_utilisee
FROM trajets t
JOIN vehicules v ON t.vehicule_id = v.id;
