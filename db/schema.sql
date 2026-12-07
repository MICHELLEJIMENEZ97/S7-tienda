DROP DATABASE IF EXISTS tienda;

CREATE DATABASE tienda;
USE tienda;

CREATE TABLE producto (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    codigo      VARCHAR(20)   NOT NULL UNIQUE,
    nombre      VARCHAR(100)  NOT NULL,
    precio      DECIMAL(10,2) NOT NULL
);

CREATE TABLE venta (
    id_venta   INT AUTO_INCREMENT PRIMARY KEY,
    fecha_hora DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total      DECIMAL(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE detalle_venta (
    id_detalle      INT AUTO_INCREMENT PRIMARY KEY,
    id_venta        INT           NOT NULL,
    id_producto     INT           NOT NULL,
    cantidad        INT           NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal        DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_venta)    REFERENCES venta(id_venta),
    FOREIGN KEY (id_producto) REFERENCES producto(id_producto)
);

CREATE TABLE devolucion (
    id_devolucion INT AUTO_INCREMENT PRIMARY KEY,
    id_detalle    INT          NOT NULL,
    cantidad      INT          NOT NULL,
    fecha_hora    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    motivo        VARCHAR(200),
    FOREIGN KEY (id_detalle) REFERENCES detalle_venta(id_detalle)
);

INSERT INTO producto (codigo, nombre, precio) VALUES
    ('1001', 'Cuaderno',  3500.00),
    ('1002', 'Lapicero',  1200.00),
    ('1003', 'Gaseosa',   2500.00),
    ('1004', 'Bolsos',   20000.00);

INSERT INTO venta (fecha_hora, total) VALUES ('2026-12-05 10:15:00', 8200.00);
INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES
    (1, 1, 2, 3500.00, 7000.00),
    (1, 2, 1, 1200.00, 1200.00);

INSERT INTO venta (fecha_hora, total) VALUES ('2026-12-06 09:30:00', 3700.00);
INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES
    (2, 3, 1, 2500.00, 2500.00),
    (2, 2, 1, 1200.00, 1200.00);

INSERT INTO devolucion (id_detalle, cantidad, fecha_hora, motivo) VALUES
    (1, 1, '2026-12-06 11:00:00', 'Se confundió de producto');
