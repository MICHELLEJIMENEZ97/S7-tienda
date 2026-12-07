const express = require('express');
const pool = require('../db/conexion');
const mensaje = require('./util');

const router = express.Router();

router.get('/informe', async (req, res) => {
    const fecha = req.query.fecha;

    if (!fecha) {
        return res.send(mensaje('Escribe una fecha en el formulario del informe.'));
    }

    try {
        const [[vendido]] = await pool.query(
            'SELECT IFNULL(SUM(total), 0) AS total FROM venta WHERE DATE(fecha_hora) = ?',
            [fecha]
        );

        const [[devuelto]] = await pool.query(
            `SELECT IFNULL(SUM(d.cantidad * dv.precio_unitario), 0) AS total
             FROM devolucion d
             JOIN detalle_venta dv ON d.id_detalle = dv.id_detalle
             WHERE DATE(d.fecha_hora) = ?`,
            [fecha]
        );

        const [ventas] = await pool.query(
            `SELECT p.nombre, SUM(dv.cantidad) AS cantidad
             FROM detalle_venta dv
             JOIN producto p ON dv.id_producto = p.id_producto
             JOIN venta v ON dv.id_venta = v.id_venta
             WHERE DATE(v.fecha_hora) = ?
             GROUP BY p.nombre`,
            [fecha]
        );

        const [devs] = await pool.query(
            `SELECT p.nombre, SUM(d.cantidad) AS cantidad
             FROM devolucion d
             JOIN detalle_venta dv ON d.id_detalle = dv.id_detalle
             JOIN producto p ON dv.id_producto = p.id_producto
             WHERE DATE(d.fecha_hora) = ?
             GROUP BY p.nombre`,
            [fecha]
        );

        const netos = {};
        ventas.forEach(f => {
            netos[f.nombre] = Number(f.cantidad);
        });
        devs.forEach(f => {
            netos[f.nombre] = (netos[f.nombre] || 0) - Number(f.cantidad);
        });

        let filas = '';
        for (const nombre in netos) {
            filas += '<tr><td>' + nombre + '</td><td>' + netos[nombre] + '</td></tr>\n';
        }

        const totalVendido = Number(vendido.total);
        const totalDevuelto = Number(devuelto.total);

        res.send(`<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Informe</title></head>
<body>
<h1>Informe del ${fecha}</h1>
<p>Total vendido: ${totalVendido}</p>
<p>Total devuelto: ${totalDevuelto}</p>
<p>Total neto: ${totalVendido - totalDevuelto}</p>
<table border="1">
<tr><th>Producto</th><th>Unidades netas</th></tr>
${filas}
</table>
<p><a href="/">Volver al menú</a></p>
</body>
</html>`);
    } catch (err) {
        res.send(mensaje('Error: ' + err.message));
    }
});

module.exports = router;