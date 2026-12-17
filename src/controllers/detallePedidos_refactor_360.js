const detallepedidos = require('../db_apis/detallePedidos');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};

      context.idpedido = req.params.idpedido;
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
          const rows = await detallepedidos.find(context);
          if (req.params.idpedido) {
            if (rows.length > 0) {
              console.log('entro aca');
              res.status(200).json(rows);
            } else {
              res.status(204).send({
                error: 'No se encontraron datos'
              })
            }
          } else {
            res.status(401).send({
              error: 'debe enviar idpedido'
            })
          }
  

        }
      });
    } catch (err) {
      next(err);
    }
  }
  
module.exports.get = get;

function getPedidoDetalleFromRec(req) {
  const pedidoDetalle = {
    id_pedido: parseInt(req.body.idpedido, 10),
    codigo: req.body.idref || req.body.codigo,
    cantidad: parseInt(req.body.cant || req.body.cantidad, 10),
    descuento_porcentaje: parseFloat(req.body.dscto || req.body.descuento_porcentaje || 0),
    precio: parseFloat(req.body.precio),
    cantidad_bk: parseInt(req.body.cantbk || req.body.cantidad_bk || 0, 10),
    lista_precio: String(req.body.lista || req.body.lista_precio)
  };

  return pedidoDetalle;
}

function post(req, res, next) {
  try {
    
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
        let detallepedido = getPedidoDetalleFromRec(req);
        detallepedido = await detallepedidos.create(detallepedido);
        res.status(201).json(detallepedido);
      }
    });
  } catch (err) {
        next(err);
      }
}

module.exports.post = post;


function put(req, res, next) {
  try {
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
        let detallepedido = getPedidoDetalleFromRec(req);

        detallepedido.iddetped = parseInt(req.body.iddetped, 10);

        detallepedido = await detallepedidos.update(detallepedido);

        if (detallepedido !== null) {
          res.status(200).json(detallepedido);
        } else {
          res.status(404).end();
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.put = put;

function del(req, res, next) {
  try {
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

        const idpedido = parseInt(req.body.idpedido, 10);
        const idref = req.body.idref;
        const success = await detallepedidos.delete(idpedido, idref);

        if (success) {
          res.status(200).end();
        } else {
          res.status(404).end();
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.delete = del;