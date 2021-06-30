const cupoCliente = require('../db_apis/cupoCliente');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};
  
      context.nit = req.params.nit;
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
          const rows = await cupoCliente.find(context);
      
          if (req.params.nit) {
            if (rows.length === 1) {
              res.status(200).json(rows[0]);
            } else {
              res.status(404).send({
                error: 'No se encontro'
              })
            }
          } 
          
          else{
            res.status(405).send({
              error: "Se puede buscar solo por nit"
            });
          }
        }
      });

    } catch (err) {
      next(err);
    }
    
  }
  
  module.exports.get = get;