const categorias = require('../db_apis/productosListas');
var jwt = require('jsonwebtoken');



function get(req, res, next) {
    try {
      token = req.headers.token;
      console.log("Token: "+token);
      //Validamos token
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
          const rows = await categorias.find();
          if (rows) {
            if (rows.length > 0) {
              res.status(200).json(rows);
            } else {
              res.status(404).end();
            }
          } 
        }
      });
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;