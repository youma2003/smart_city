-- Clear all existing data (in reverse order due to foreign keys)
TRUNCATE TABLE trajets CASCADE;
TRUNCATE TABLE interventions CASCADE;
TRUNCATE TABLE vehicules CASCADE;
TRUNCATE TABLE citoyens CASCADE;
TRUNCATE TABLE capteurs CASCADE;
TRUNCATE TABLE techniciens CASCADE;
TRUNCATE TABLE proprietaires CASCADE;

-- Reset sequences
ALTER SEQUENCE proprietaires_id_seq RESTART WITH 1;
ALTER SEQUENCE capteurs_id_seq RESTART WITH 1;
ALTER SEQUENCE techniciens_id_seq RESTART WITH 1;
ALTER SEQUENCE interventions_id_seq RESTART WITH 1;
ALTER SEQUENCE citoyens_id_seq RESTART WITH 1;
ALTER SEQUENCE vehicules_id_seq RESTART WITH 1;
ALTER SEQUENCE trajets_id_seq RESTART WITH 1;
