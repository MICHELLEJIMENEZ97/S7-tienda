const express = require('express');
const path = require('path');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'vistas')));

app.use(require('./rutas/ventas'));
app.use(require('./rutas/devolucion'));
app.use(require('./rutas/informe'));
app.use(require('./rutas/productos'));

app.listen(3000, () => {
    console.log('Servidor en http://localhost:3000');
});