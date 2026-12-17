const devoluciones = require('../db_apis/devoluciones');
var jwt = require('jsonwebtoken');

async function get(req, res, next) {
  try {
    const tokenHeader = req.headers.token;

    if (!tokenHeader) {
      return res.status(401).json({ error: "Es necesario el token de autenticación" });
    }

    const token = tokenHeader.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function (err) {
      if (err) {
        return res.status(401).json({ error: "Token inválido" });
      }

      const context = {
        nit: req.params.nit,
        sucursal: req.params.sucursal
      };

      if (!context.nit) {
        return res.status(400).json({ error: "Debe ingresar el NIT" });
      }

      const rows = await devoluciones.find(context);

      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "No se encontraron devoluciones" });
      }

      // 🔥 Si pidió sucursal → una sola fila
      if (context.sucursal) {
        return res.status(200).json(rows[0]);
      }

      // 🔥 Si solo pidió NIT → principal + sucursales
      return res.status(200).json(rows);
    });

  } catch (err) {
    next(err);
  }
}

module.exports.get = get;
