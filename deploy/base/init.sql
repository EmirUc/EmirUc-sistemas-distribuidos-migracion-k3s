CREATE TABLE IF NOT EXISTS products (sku VARCHAR(50) PRIMARY KEY, name VARCHAR(80) NOT NULL, price DECIMAL(8,2) NOT NULL);
INSERT IGNORE INTO products VALUES ('ST-001','Cuaderno cuadriculado',38.50),('ST-002','Carpeta de prácticas',26.00),('ST-003','Adaptador de red',189.00);
