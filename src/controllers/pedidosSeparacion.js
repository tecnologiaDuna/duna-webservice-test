const pedidosSeparacion = require('../db_apis/pedidosSeparacion');
const jwt = require('jsonwebtoken');

function get(req, res, next) {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: 'Es necesario el token de autenticación'
      });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({
          error: 'Token inválido'
        });
      }

      try {
        const nit = req.params.nit || req.query.nit;

        if (!nit || String(nit).trim() === '') {
          return res.status(400).send({
            error: 'Es necesario enviar el NIT del cliente'
          });
        }

        const data = await pedidosSeparacion.findByNit({ nit });

        return res.status(200).json(data);
      } catch (dbErr) {
        next(dbErr);
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.get = get;