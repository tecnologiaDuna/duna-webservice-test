const devolucionMensual = require('../db_apis/devolucionMensual');
var jwt = require('jsonwebtoken');
 
// function get(req, res, next) {
//   try {
//     const tokenHeader = req.headers.token;

//     if (!tokenHeader) {
//       return res.status(401).json({ error: "Es necesario el token de autenticación" });
//     }

//     const token = tokenHeader.replace('Bearer ', '');

//     jwt.verify(token, 'Secret Password', async function(err) {
//       if (err) {
//         return res.status(401).json({ error: "Token inválido" });
//       }

//       const context = {
//         nit: req.params.nit,
//         sucursal: req.params.sucursal,
//         fechaini: req.headers.fechaini,
//         fechafin: req.headers.fechafin
//       };

//       if (!context.nit || !context.fechaini || !context.fechafin) {
//         return res.status(400).json({ error: "Debe enviar nit, fechaini y fechafin" });
//       }

//       const rows = await devolucionMensual.find(context);

//       return res.status(200).json(rows[0]); // siempre es agregado
//     });

//   } catch (err) {
//     next(err);
//   }
// }

function get(req, res, next) {
  try {
    const tokenHeader = req.headers.token;

    if (!tokenHeader) {
      return res.status(401).json({ error: "Es necesario el token de autenticación" });
    }

    const token = tokenHeader.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function (err) {
      if (err) {
        return res.status(401).json({ error: 'Token inválido' });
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

      const rows = await devolucionMensual.find(context);

      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: "No se encontraron movimientos" });
      }

      // 🔥 Si pidió sucursal → devuelve una sola
      if (context.sucursal) {
        return res.status(200).json(rows[0]);
      }

      // 🔥 Si solo pidió NIT → devuelve principal + sucursales
      return res.status(200).json(rows);
    });

  } catch (err) {
    next(err);
  }
}

  module.exports.get = get;