const users = require('../db_apis/users');
var jwt = require('jsonwebtoken');



function get(req, res, next) {
    try {
      const context = {};
      
      context.id = parseInt(req.params.id, 10);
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
          const rows = await users.find(context);
          if (req.params.id) {
            if (rows.length === 1) {
              res.status(200).json(rows[0]);
            } else {
              res.status(404).end();
            }
          } else {
            res.status(200).json(rows);
          }
        }
      })
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;