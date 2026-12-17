const clientes = require('../db_apis/foto');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};
  
      context.nit = req.params.nit;
      context.telefono = req.params.telefono;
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
          const rows = await clientes.find(context);
      
          if (req.params.nit) {
            if (rows.length === 1) {
              res.status(200).json(rows[0]);
              //   res.sendFile('../src/img/1093215633.jpeg');

            } else {
              res.status(405).end();
            }
          } 
          else if (req.params.telefono) {
            if (rows.length === 1) {
              res.status(200).json(rows[0]);
            } else {
              res.status(404).end();
            }
          } 
          else{
            res.status(405).send({
              error: "Se puede buscar por nit o telefono"
            });
          }
        }
      });

    } catch (err) {
      next(err);
    }
    
  }
  
  module.exports.get = get;