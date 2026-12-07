const express = require('express');
const pool = require('../db/conexion');
const mensaje = require('./util');

const router = express.Router();

router.get('/productos', async (req, res) => {
    try {
        const [productos] = await pool.query(
            'SELECT codigo, nombre, precio FROM producto ORDER BY codigo'
        );

        let filas = '';
        productos.forEach(p => {
            filas += '<tr><td>' + p.codigo + '</td><td>' + p.nombre + '</td><td>' + Number(p.precio) + '</td></tr>\n';
        });

        res.send(`<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Productos</title></head>
<body>
<h1>Productos</h1>
<table border="1">
<tr><th>Código</th><th>Nombre</th><th>Precio</th></tr>
${filas}
</table>

<h2>Agregar producto</h2>
<form method="POST" action="/producto">
<p>Código: <input type="text" name="codigo"></p>
<p>Nombre: <input type="text" name="nombre"></p>
<p>Precio: <input type="number" name="precio" min="0" step="0.01"></p>
<button type="submit">Guardar producto</button>
</form>

<p><a href="/">Volver al menú</a></p>
</body>
</html>`);
    } catch (err) {
        res.send(mensaje('Error: ' + err.message));
    }
});

router.post('/producto', async (req, res) => {
    try {
        const codigo = (req.body.codigo || '').trim();
        const nombre = (req.body.nombre || '').trim();
        const precio = parseFloat(req.body.precio);

        if (codigo === '' || nombre === '' || isNaN(precio) || precio < 0) {
            return res.send(mensaje('El código, el nombre y el precio son obligatorios.'));
        }

        await pool.query(
            'INSERT INTO producto (codigo, nombre, precio) VALUES (?, ?, ?)',
            [codigo, nombre, precio]
        );

        res.send(mensaje('Producto ' + nombre + ' guardado con el código ' + codigo + '.'));
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.send(mensaje('Ya existe un producto con el código ' + req.body.codigo + '.'));
        }
        res.send(mensaje('Error: ' + err.message));
    }
});

module.exports = router;
