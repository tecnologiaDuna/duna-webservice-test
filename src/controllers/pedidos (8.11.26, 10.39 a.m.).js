const pedidos = require('../db_apis/pedidos');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};
  
      context.idpedido = req.params.idpedido;
      context.tipodoc = req.params.tipodoc;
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
          const rows = await pedidos.find(context);
          if (context.idpedido && context.tipodoc) {
            // if (rows.length === 1) {
              res.status(200).json(rows);
            // } else {
            //   res.status(404).send({
            //     error: "no puede llamar todos los pedidos 1"
            //   });
            // }
          } 
          
          else if(context.nit){
            if (rows.length >= 0) {
              res.status(200).json(rows);
            } else {
              res.status(404).send({
                error: "no puede llamar todos los pedidos 2"
              });
            }
          }
          else if(!(context.idpedido && context.tipodoc && context.nit)) {
            res.status(401).send({
              error: "Es necesario nit ó el prefijo y numero del pedido"
            });
          }
        }       
      });     
  } catch (err) {
      next(err);
  }
}
  
module.exports.get = get;

function getPedidoFromRec(req) {
  const pedido = {
    tipodoc: req.body.tipodoc,
    idclien: req.body.idclien,
    codvendedor: req.body.codvendedor,
    usuariocrea: req.body.usuariocrea,
    listaprecios: req.body.listaprecios,
    condpago: req.body.condpago,
    dscto: 0,
    obscarte: req.body.notapedido,
    direnvio: req.body.direnvio,
    created_at: req.body.created_at
  };

  return pedido;
}

function postPedidoFromRec(req) {
  const pedido = {
    
   tipodoc: req.body.tipodoc,
    idclien: req.body.idclien,
    codvendedor: req.body.codvendedor,
    usuariocrea: req.body.usuariocrea,
    condpago: req.body.condpago,
    listaprecios: req.body.listaprecios,
    dscto: 0,
    obscarte: req.body.notapedido,
    direnvio: req.body.direnvio,
    created_at: req.body.created_at,
    updated_at: req.body.updated_at,
    idpedido: req.body.idpedido
  };
  return pedido;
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
        let pedido = getPedidoFromRec(req);
        pedido = await pedidos.create(pedido);
        res.status(201).json(pedido);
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
        let pedido = postPedidoFromRec(req);

        pedido.idpedido = parseInt(req.body.idpedido, 10);

        pedido = await pedidos.update(pedido);

        if (pedido !== null) {
          res.status(200).json(pedido);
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
        const success = await pedidos.delete(idpedido);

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