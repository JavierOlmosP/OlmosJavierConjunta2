

CREATE TABLE Vuelo{
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY;
    numero_vuelo	VARCHAR(6)	UNIQUE NOT NULL; formato AA1234
    aerolinea	VARCHAR(60)	NOT NULL;
    origen	VARCHAR(3) NOT NULL; Código IATA
    destino	VARCHAR(3)	NOT NULL; Código IATA, obligatorio, distinto de origen
    fecha_salida	TIMESTAMP NOT NULL;	Obligatoria
    fecha_llegada	TIMESTAMP NOT NULL;	Obligatoria, posterior a fecha_salida
    estado	Enum	programado, en_vuelo, aterrizado, cancelado
    capacidad	INT NOT NULL;	Mayor que cero
    precio_base	Decimal (10,2);	Mayor o igual a cero
    creado_en	CURRENT_TIMESTAMP();	Valor por defecto del sistema
}