const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',    // mysql de xampp corre en la maquina local
    port: 3306,            // puerto por defecto de mysql
    user: 'root',          // usuario por defecto de xampp
    password: '',          // xampp no trae clave configurada
    database: 'tienda',
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;
