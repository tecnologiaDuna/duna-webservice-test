const login = require('../db_apis/login');
const jwt = require('jsonwebtoken');
const md5 = require('md5');
const palabraSecreta = 'Secret Password';

async function post(req, res, next) {
    try {
      const context = {};
  
      context.username = req.body.username;
      context.password = md5(req.body.password);
      if (context.username && context.password) {
        const rows = await login.find(context);
        if (rows.length === 1) {
          var tokenData = {
            username: context.username,
            password: context.password
          }
          var token = jwt.sign(tokenData, palabraSecreta, {
            expiresIn: 60 * 60 * 5 // expires in 5 hours
         });

         res.send({
           token
          })
        } else {
          res.status(404).end();
        }
        
        
          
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