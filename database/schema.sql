SET NAMES utf8mb4;

DROP DATABASE IF EXISTS vuelos_db;
CREATE DATABASE vuelos_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE vuelos_db;

CREATE TABLE Vuelo{
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY;
    numero_vuelo	VARCHAR(6)	UNIQUE NOT NULL; formato AA1234
    aerolinea	VARCHAR(60)	NOT NULL;
    origen	VARCHAR(3) NOT NULL ;

    destino VARCHAR(3) NOT NULL ;
    CONSTRAINT ck_destino CHECK (destino != origen);

    fecha_salida	TIMESTAMP NOT NULL;
    fecha_llegada	TIMESTAMP NOT NULL ;
    CONSTRAINT ck_fecha_llegada CHECK (fecha_llegada > fecha_salida);

    estado VARCHAR(20) NOT NULL;
    CONSTRAINT ck_estado CHECK (estado IN ('programado', 'en_vuelo', 'aterrizado', 'cancelado')) NOT NULL;

    capacidad	INT NOT NULL;
    CONSTRAINT ck_capacidad CHECK (capacidad > 0);

    precio_base Decimal (10,2) NOT NULL;
    CONSTRAINT ck_precio_base CHECK (precio_base >= 0);
    creado_en NOT NULL DEFAULT CURRENT_TIMESTAMP();	
}

INSERT INTO vuelos (id, numero_vuelo, aerolinea, origen, destino, fecha_salida, fecha_llegada, estado, capacidad, precio_base) VALUES
(1, 'LA1234', 'Latam Airlines', 'LIM', 'BOG', '2023-10-01 08:00:00', '2023-10-01 11:00:00', 'programado', 150, 200.00),
(2, 'AA5678', 'American Airlines', 'JFK', 'LAX', '2023-10-02 14:00:00', '2023-10-02 17:00:00', 'programado', 200, 350.00),
(3, 'IB9876', 'Iberia', 'MAD', 'CDT', '2023-10-03 16:30:00', '2023-10-03 19:30:00', 'programado', 180, 300.00);

SELECT * FROM vuelos;