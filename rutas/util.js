function mensaje(texto) {
    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><title>Tienda</title></head>
<body>
<p>${texto}</p>
<p><a href="/">Volver al menú</a></p>
</body>
</html>`;
}

module.exports = mensaje;
