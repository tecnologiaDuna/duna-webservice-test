
const partidas = require('../db_apis/partidas');
const jwt = require('jsonwebtoken');

async function get(req, res, next) {
    try {

        const context = {
            nit: req.params.nit,
            prefijo: req.params.prefijo,
            consecutivo: req.params.consecutivo
        };

        let token = req.headers.token;

        // Validar que se haya enviado el token
        if (!token) {
            return res.status(401).send({
                error: 'Es necesario el token de autenticación'
            });
        }

        // Eliminar Bearer si viene incluido
        token = token.replace('Bearer ', '');

        // Validar token
        jwt.verify(token, 'Secret Password', async function(err) {

            if (err) {
                return res.status(401).send({
                    error: 'Token inválido'
                });
            }

            try {

                // Consultar y descargar el PDF
                const rows = await partidas.find(context);

                // Si Laravel o la descarga presentan un error
                if (!rows.success) {
                    return res.status(502).json(rows);
                }

                // Respuesta exitosa
                return res.status(200).json(rows);

            } catch (error) {
                console.error(
                    'Error en consulta de partidas:',
                    error.message
                );

                return next(error);
            }
        });

    } catch (error) {
        return next(error);
    }
}

module.exports.get = get;
