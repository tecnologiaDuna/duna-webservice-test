const facturacionMensual = require('../db_apis/facturacionMensual');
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
        sucursal: req.params.sucursal,
        fechaini: req.headers.fechaini,
        fechafin: req.headers.fechafin
      };

      if (!context.nit || !context.fechaini || !context.fechafin) {
        return res.status(400).json({
          error: "Debe enviar NIT, fechaini y fechafin"
        });
      }

      const rows = await facturacionMensual.find(context);

      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "No se encontraron facturas" });
      }

      // 🔥 Si pidió sucursal → solo una
      if (context.sucursal) {
        return res.status(200).json(rows);
      }

      // 🔥 Si solo pidió NIT → principal + sucursales
      return res.status(200).json(rows);
    });

  } catch (err) {
    next(err);
  }
}

module.exports.get = get;
