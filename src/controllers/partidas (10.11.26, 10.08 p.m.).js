const partidas = require('../db_apis/partidas');
var jwt = require('jsonwebtoken');

async function get(req, res, next) {
  try {
    const context = {
      nit: req.params.nit,
      prefijo: req.params.prefijo,
      consecutivo: req.params.consecutivo
    };

    let token = req.headers.token;

    if (!token) {
      return res.status(401).send({ error: "Es necesario el token de autenticación" });
    }

    token = token.replace('Bearer ', '');
    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({ error: 'Token inválido' });
      }

      try {
        const rows = await partidas.find(context);
        return res.status(200).json(rows); // ← ¡respuesta aquí!
      } catch (err) {
        return next(err); // por si falla la DB
      }
    });

  } catch (err) {
    next(err);
  }
}

module.exports.get = get;

