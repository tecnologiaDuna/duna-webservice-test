const articulos = require('../db_apis/articulos');
var jwt = require('jsonwebtoken');

async function get(req, res, next) {
    try {
      const context = {};
  
      context.codigo = req.params.codigo;
      context.descripcion = req.params.descripcion;
      context.categoria = req.params.categoria;
      context.linea = req.params.linea;
      context.lista_precio = req.headers.lista_precio;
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
            const rows = await articulos.find(context);
        
            if (req.params.codigo) {
              if (rows.length >= 1) {
                res.status(200).json(rows);
              } else if (rows.length === 0) {
                res.status(204).send({
                  error: 'No se encontraron productos'
                });
              }else {
                res.status(404).send({
                  error: 'Debe ingresar un codigo o descripcion de producto valido'
                });
              }
            }
            else if (req.params.descripcion) {
              if (rows.length >= 1) {
                res.status(200).json(rows);
              } else if (rows.length === 0) {
                res.status(204).send({
                  error: 'No se encontraron productos'
                });
              }else {
                res.status(404).send({
                  error: 'Debe ingresar un codigo o descripcion de producto valido'
                });
              }
            }
            else if (req.params.categoria) {
              if (rows.length >= 1) {
                res.status(200).json(rows);
              } else if (rows.length === 0) {
                res.status(204).send({
                  
                  error: 'No se encontraron productos'
                });
              }else {
                res.status(204).send({
                  error: 'Debe ingresar un codigo o descripcion de producto valido'
                });
              }
            }

            else if (req.params.linea) {
              if (rows.length >= 0) {
                res.status(200).json(rows);
              } else if (rows.length === 0) {
                res.status(404).send({
                  error: 'No se encontraron productos'
                });
              }else {
                res.status(404).send({
                  error: 'Debe ingresar un codigo o descripcion de producto valido'
                });
              }
            }else {
              res.status(404).send({
                error: 'Debe ingresar un codigo, descripcion o linea de producto valido'
              });
            }
          }
        });
      
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;
