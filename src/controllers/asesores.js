const asesores = require('../db_apis/asesores');
var jwt = require('jsonwebtoken');

async function get(req, res, next) {
    try {
      const context = {};
  
      context.zona = req.params.zona;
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
            const rows = await asesores.find(context);
            if (req.params.zona) {
              if (rows.length === 1) {
                res.status(200).json(rows[0]);
              } else {
                res.status(204).send({
                  error: 'No se encontraron asesores'
                });
              }
            }
              }
        });
      
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;
