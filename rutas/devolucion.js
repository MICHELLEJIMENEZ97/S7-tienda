const express = require('express');
const pool = require('../db/conexion');
const mensaje = require('./util');

const router = express.Router();

router.post('/devolucion', async (req, res) => {
    try {
        const idVenta = parseInt(req.body.id_venta, 10);
        const codigo = (req.body.codigo || '').trim();
        const cantidad = parseInt(req.body.cantidad, 10);
        const motivo = req.body.motivo || null;

        if (!(idVenta > 0) || codigo === '' || !(cantidad > 0)) {
            return res.send(mensaje('El número de venta, el código y la cantidad son obligatorios.'));
        }

        const [lineas] = await pool.query(
            `SELECT dv.id_detalle, dv.cantidad, dv.precio_unitario
             FROM detalle_venta dv
             JOIN producto p ON dv.id_producto = p.id_producto
             WHERE dv.id_venta = ? AND p.codigo = ?`,
            [idVenta, codigo]
        );

        if (lineas.length === 0) {
            return res.send(mensaje('La venta ' + idVenta + ' no tiene el producto ' + codigo + '.'));
        }

        const linea = lineas[0];

        const [[previa]] = await pool.query(
            'SELECT IFNULL(SUM(cantidad), 0) AS devuelta FROM devolucion WHERE id_detalle = ?',
            [linea.id_detalle]
        );

        if (Number(previa.devuelta) + cantidad > linea.cantidad) {
            return res.send(mensaje(
                'No se puede devolver ' + cantidad + ' unidad(es). En esa venta se compraron ' +
                linea.cantidad + ' y ya se devolvieron ' + previa.devuelta + '.'
            ));
        }

        await pool.query(
            'INSERT INTO devolucion (id_detalle, cantidad, motivo) VALUES (?, ?, ?)',
            [linea.id_detalle, cantidad, motivo]
        );

        const valor = cantidad * Number(linea.precio_unitario);
        res.send(mensaje('Devolución registrada: ' + cantidad + ' unidad(es) de ' + codigo + '. Valor devuelto: ' + valor + '.'));
    } catch (err) {
        res.send(mensaje('Error: ' + err.message));
    }
});

module.exports = router;