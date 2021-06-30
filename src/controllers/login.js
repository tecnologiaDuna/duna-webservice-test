var jwt = require('jsonwebtoken');


async function post(req, res, next) {
    try {
      const context = {};
  
      context.username = req.body.username;
      context.password = req.body.password;
      if (context.username && context.password) {
        if( !(context.username === 'singleclick' && context.password === 'pass')){
            
            res.status(401).send({
              error: 'usuario o contraseña inválidos'
            })
            return
          }
          var tokenData = {
            username: context.username,
            password: context.password
          }
        
          var token = jwt.sign(tokenData, 'Secret Password', {
             expiresIn: 60 * 60 * 3 // expires in 3 hours
          })
        
          res.send({
            token
          })
        }else{
            res.status(401).send({
                error: 'Debe ingresar usuario y contraseña'
            })
      }
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.post = post;