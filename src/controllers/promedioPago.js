const promedio = require('../db_apis/promedioPago');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
  try {
    const context = {};
    context.nit = req.params.nit || null;

    let token = req.headers.token;
    if (!token) {
      return res.status(401).send({ error: "Es necesario el token de autenticación" });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({ error: 'Token inválido' });
      }

      const rows = await promedio.find(context);

      if (rows.length === 0) {
        return res.status(204).send({ error: 'No se encontraron facturas' });
      }

      res.status(200).json(rows);
    });

  } catch (err) {
    next(err);
  }
}

  
module.exports.get = get;

