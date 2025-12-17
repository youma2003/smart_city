from models.db import mysql
from datetime import datetime, timedelta
import random

def seed_data():
    cursor = mysql.connection.cursor()

    # =========================
    # 1️⃣ PROPRIETAIRES
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM proprietaires")
    if cursor.fetchone()['c'] == 0:
        proprietaires = [
            ("Municipalité de Sousse", "Centre Ville", "73 000 000", "contact@sousse.tn"),
            ("GreenTech Partner", "Zone Industrielle", "70 111 222", "info@greentech.tn"),
            ("EcoSmart Solutions", "Sahloul", "73 222 333", "contact@ecosmart.tn"),
            ("Urban IoT Corp", "Port El Kantaoui", "70 444 555", "info@urbaniot.tn"),
            ("Smart City Innovations", "Hammam Sousse", "73 666 777", "hello@smartcity.tn")
        ]
        cursor.executemany(
            """
            INSERT INTO proprietaires (nom, adresse, telephone, email)
            VALUES (%s, %s, %s, %s)
            """,
            proprietaires
        )

    # =========================
    # 2️⃣ CAPTEURS (Expanded to 25 sensors)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM capteurs")
    if cursor.fetchone()['c'] == 0:
        # Sousse districts with coordinates
        districts = [
            ("Médina", 35.8254, 10.6084),
            ("Port El Kantaoui", 35.8950, 10.5950),
            ("Centre Ville", 35.8256, 10.6370),
            ("Hammam Sousse", 35.8600, 10.6000),
            ("Sahloul", 35.8350, 10.5950),
            ("Jawhara", 35.8180, 10.6150),
            ("Khezama", 35.8450, 10.6250),
            ("Sousse Riadh", 35.8100, 10.6300)
        ]
        
        sensor_types = ["air_quality", "traffic", "energy", "waste"]
        statuses = ["active", "active", "active", "maintenance", "offline"]  # More active sensors
        
        capteurs = []
        sensor_id = 1
        
        for sensor_type in sensor_types:
            for i in range(6):  # 6 sensors per type = 24 total
                district, lat, lon = random.choice(districts)
                status = random.choice(statuses)
                owner_id = random.randint(1, 5)
                
                # Add some variation to coordinates
                lat_offset = random.uniform(-0.01, 0.01)
                lon_offset = random.uniform(-0.01, 0.01)
                
                # Air quality sensors have values
                value = random.randint(20, 150) if sensor_type == "air_quality" else None
                
                capteurs.append((
                    f"{sensor_type[:2].upper()}-{sensor_id:03d}",
                    sensor_type,
                    district,
                    status,
                    owner_id,
                    (datetime.now() - timedelta(days=random.randint(30, 365))).strftime("%Y-%m-%d"),
                    value,
                    round(lat + lat_offset, 6),
                    round(lon + lon_offset, 6)
                ))
                sensor_id += 1
        
        cursor.executemany(
            """
            INSERT INTO capteurs
            (uuid, type, localisation, statut, proprietaire_id, date_installation, value, latitude, longitude)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            capteurs
        )

    # =========================
    # 3️⃣ TECHNICIENS (Expanded to 8)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM techniciens")
    if cursor.fetchone()['c'] == 0:
        techniciens = [
            ("Ben Ali", "Ahmed", "Capteurs IoT"),
            ("Trabelsi", "Sana", "Maintenance prédictive"),
            ("Gharbi", "Youssef", "Systèmes intelligents"),
            ("Mansour", "Leila", "Réseaux sans fil"),
            ("Kacem", "Mohamed", "Analyse de données"),
            ("Bouazizi", "Fatma", "Capteurs environnementaux"),
            ("Jebali", "Karim", "Maintenance corrective"),
            ("Hamdi", "Amira", "IoT et Cloud")
        ]
        cursor.executemany(
            """
            INSERT INTO techniciens (nom, prenom, certification)
            VALUES (%s, %s, %s)
            """,
            techniciens
        )

    # =========================
    # 4️⃣ INTERVENTIONS (Expanded to 15)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM interventions")
    if cursor.fetchone()['c'] == 0:
        natures = ["corrective", "predictive", "curative"]
        interventions = []
        
        for i in range(15):
            capteur_id = random.randint(1, 24)
            technicien_id = random.randint(1, 8)
            date = datetime.now() - timedelta(days=random.randint(0, 60))
            nature = random.choice(natures)
            duree = random.randint(30, 180)
            cout = round(random.uniform(80, 500), 2)
            impact_co2 = round(random.uniform(5, 25), 2)
            
            interventions.append((
                capteur_id,
                technicien_id,
                random.randint(1, 3),  # valide_par_id
                date.strftime("%Y-%m-%d %H:%M:%S"),
                nature,
                duree,
                cout,
                impact_co2
            ))
        
        cursor.executemany(
            """
            INSERT INTO interventions
            (capteur_id, technicien_id, valide_par_id, date_heure, nature, duree, cout, impact_co2)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            interventions
        )

    # =========================
    # 5️⃣ CITOYENS (Expanded to 20)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM citoyens")
    if cursor.fetchone()['c'] == 0:
        prenoms = ["Meriem", "Ali", "Nour", "Youssef", "Leila", "Mohamed", "Fatma", "Karim", "Amira", "Ahmed",
                   "Sana", "Hichem", "Rania", "Bilel", "Ines", "Mehdi", "Salma", "Tarek", "Nesrine", "Fares"]
        noms = ["Chaabane", "Haddad", "Khalfallah", "Ben Salem", "Trabelsi", "Mansour", "Bouazizi", "Jebali",
                "Hamdi", "Gharbi", "Kacem", "Dridi", "Ayari", "Chatti", "Mejri", "Sassi", "Zouari", "Khelifi"]
        adresses = ["Sahloul", "Jawhara", "Médina", "Centre Ville", "Port El Kantaoui", "Hammam Sousse", "Khezama", "Sousse Riadh"]
        mobilites = ["transport public", "vélo", "marche", "covoiturage", "trottinette électrique"]
        
        citoyens = []
        for i in range(20):
            nom = random.choice(noms)
            prenom = random.choice(prenoms)
            adresse = random.choice(adresses)
            telephone = f"{random.randint(20, 29)} {random.randint(100, 999)} {random.randint(100, 999)}"
            email = f"{prenom.lower()}.{nom.lower()}@mail.tn"
            score = random.randint(30, 100)
            mobilite = random.choice(mobilites)
            
            citoyens.append((nom, prenom, adresse, telephone, email, score, mobilite))
        
        cursor.executemany(
            """
            INSERT INTO citoyens
            (nom, prenom, adresse, telephone, email, score_engagement, preferences_mobilite)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            citoyens
        )

    # =========================
    # 6️⃣ VEHICULES (Expanded to 12)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM vehicules")
    if cursor.fetchone()['c'] == 0:
        vehicle_types = [
            ("garbage_truck", 40, 60),
            ("street_sweeper", 30, 45),
            ("patrol", 25, 35),
            ("shuttle", 50, 70),
            ("maintenance_van", 35, 50),
            ("electric_bus", 80, 120)
        ]
        
        vehicules = []
        for i in range(12):
            plaque = f"{random.randint(100, 999)} TUN {random.randint(1000, 9999)}"
            vtype, base_energy, base_co2 = random.choice(vehicle_types)
            energie = round(base_energy + random.uniform(-10, 20), 1)
            co2 = round(base_co2 + random.uniform(-15, 30), 1)
            
            vehicules.append((plaque, vtype, energie, co2))
        
        cursor.executemany(
            """
            INSERT INTO vehicules
            (plaque, type, energie_utilisee, co2_sauve)
            VALUES (%s, %s, %s, %s)
            """,
            vehicules
        )

    # =========================
    # 7️⃣ TRAJETS (Expanded to 30)
    # =========================
    cursor.execute("SELECT COUNT(*) as c FROM trajets")
    if cursor.fetchone()['c'] == 0:
        locations = [
            "Médina", "Port El Kantaoui", "Centre Ville", "Hammam Sousse",
            "Sahloul", "Jawhara", "Khezama", "Sousse Riadh",
            "Décharge Sousse", "Commissariat", "Hôpital", "Université"
        ]
        
        trajets = []
        for i in range(30):
            vehicule_id = random.randint(1, 12)
            origine = random.choice(locations)
            destination = random.choice([loc for loc in locations if loc != origine])
            duree = random.randint(15, 60)
            economie = round(random.uniform(5, 30), 1)
            
            trajets.append((vehicule_id, origine, destination, duree, economie))
        
        cursor.executemany(
            """
            INSERT INTO trajets
            (vehicule_id, origine, destination, duree, economie_co2)
            VALUES (%s, %s, %s, %s, %s)
            """,
            trajets
        )

    mysql.connection.commit()
    cursor.close()

    print("✅ Données d'exemple insérées avec succès")
    print("📊 Base de données enrichie:")
    print("   - 5 Propriétaires")
    print("   - 24 Capteurs (6 par type)")
    print("   - 8 Techniciens")
    print("   - 15 Interventions")
    print("   - 20 Citoyens")
    print("   - 12 Véhicules")
    print("   - 30 Trajets")
