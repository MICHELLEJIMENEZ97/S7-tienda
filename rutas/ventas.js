const express = require('express');
const pool = require('../db/conexion');
const mensaje = require('./util');

const router = express.Router();

router.post('/venta', async (req, res) => {
    try {
        const lineas = [];

        for (let i = 1; i <= 3; i++) {
            const codigo = (req.body['codigo' + i] || '').trim();
            const cantidad = parseInt(req.body['cantidad' + i], 10);

            if (codigo === '' && !cantidad) {
                continue;
            }

            if (codigo === '' || !(cantidad > 0)) {
                return res.send(mensaje('Revisa la línea ' + i + ': el código y la cantidad son obligatorios.'));
            }

            const [filas] = await pool.query(
                'SELECT id_producto, precio FROM producto WHERE codigo = ?',
                [codigo]
            );

            if (filas.length === 0) {
                return res.send(mensaje('No existe un producto con el código ' + codigo + '.'));
            }

            lineas.push({
                id_producto: filas[0].id_producto,
                cantidad: cantidad,
                precio: Number(filas[0].precio)
            });
        }

        if (lineas.length === 0) {
            return res.send(mensaje('Debes registrar al menos un producto.'));
        }

        let total = 0;
        lineas.forEach(l => {
            l.subtotal = l.cantidad * l.precio;
            total += l.subtotal;
        });

        const [venta] = await pool.query(
            'INSERT INTO venta (total) VALUES (?)',
            [total]
        );

        for (const l of lineas) {
            await pool.query(
                'INSERT INTO detalle_venta (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
                [venta.insertId, l.id_producto, l.cantidad, l.precio, l.subtotal]
            );
        }

        res.send(mensaje('Venta registrada. Número de venta: ' + venta.insertId + '. Total: ' + total + '.'));
    } catch (err) {
        res.send(mensaje('Error: ' + err.message));
    }
});

router.get('/ventas', async (req, res) => {
    try {
        const [filas] = await pool.query(
            `SELECT v.id_venta, v.fecha_hora, p.codigo, p.nombre, dv.cantidad, dv.subtotal
             FROM venta v
             JOIN detalle_venta dv ON v.id_venta = dv.id_venta
             JOIN producto p ON dv.id_producto = p.id_producto
             ORDER BY v.id_venta, dv.id_detalle`
        );

        let filasHtml = '';
        filas.forEach(f => {
            filasHtml += '<tr><td>' + f.id_venta + '</td><td>' + new Date(f.fecha_hora).toLocaleString('es-CO') +
                '</td><td>' + f.codigo + '</td><td>' + f.nombre + '</td><td>' + f.cantidad +
                '</td><td>' + Number(f.subtotal) + '</td></tr>\n';
        });

        res.send(`<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Ventas</title></head>
<body>
<h1>Ventas registradas</h1>
<table border="1">
<tr><th>Venta</th><th>Fecha y hora</th><th>Código</th><th>Producto</th><th>Cantidad</th><th>Subtotal</th></tr>
${filasHtml}
</table>
<p><a href="/">Volver al menú</a></p>
</body>
</html>`);
    } catch (err) {
        res.send(mensaje('Error: ' + err.message));
    }
});

module.exports = router;