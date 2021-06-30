const facturacionMensual = require('../db_apis/facturacionMensual');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};
  
      context.nit = req.params.nit;
      context.fechaini = req.headers.fechaini;
      context.fechafin = req.headers.fechafin;
      token = req.headers.token;
      
      if(!token){
        res.status(401).send({
          error: "Es necesario el token de autenticación"
        })
        return
      }

      token = token.replace('Bearer ', '');


      jwt.verify(token, 'Secret Password', async function(err) {
        if (err) {
          res.status(401).send({
            error: 'Token inválido'
          })
        } else {
            const rows = await facturacionMensual.find(context);
        
            if (req.params.nit && req.headers.fechaini && req.headers.fechafin) {
              if (rows.length === 1) {
                res.status(200).json(rows[0]);
              } else {
                res.status(200).json(rows);
              }
            } else {
              res.status(404).send({
                error: "Debe ingresar el nit y el rango de fechas"
              });
            }
          }
        });
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;