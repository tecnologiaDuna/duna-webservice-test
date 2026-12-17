const pedidos = require('../db_apis/pedidos');
const jwt = require('jsonwebtoken');

function get(req, res, next) {
  try {
    const context = {};

    context.idpedido = req.params.idpedido;
    context.tipodoc = req.params.tipodoc;
    context.nit = req.params.nit;

    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: "Es necesario el token de autenticación"
      });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({
          error: 'Token inválido'
        });
      }

      try {
        const rows = await pedidos.find(context);

        if (context.idpedido || context.nit) {
          return res.status(200).json(rows);
        } else {
          return res.status(400).send({
            error: "Es necesario el nit o el ID del pedido"
          });
        }
      } catch (dbErr) {
        next(dbErr);
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.get = get;

/**
 * Mapea el body recibido al objeto compatible con la tabla MySQL
 */
function getPedidoFromRec(req) {
  return {
    // Campos del modelo legacy (Oracle)
    tipodoc: req.body.tipodoc,
    idclien: req.body.idclien,
    codvendedor: req.body.codvendedor,
    usuariocrea: req.body.usuariocrea,
    listaprecios: req.body.listaprecios,
    condpago: req.body.condpago,
    dscto: req.body.dscto || 0,
    obscarte: req.body.notapedido || req.body.notas,
    direnvio: req.body.direnvio,
    created_at: req.body.created_at,

    // Campos directos de la tabla MySQL
    tipo_documento: req.body.tipo_documento,
    nit_cliente: req.body.nit_cliente,
    digito_verificacion: req.body.digito_verificacion,
    nombre_cliente: req.body.nombre_cliente,
    razon_social_cliente: req.body.razon_social_cliente,
    correo_cliente: req.body.correo_cliente,
    ciudad_cliente: req.body.ciudad_cliente,
    departamento_cliente: req.body.departamento_cliente,
    direccion_envio: req.body.direccion_envio,
    codigo_asesor: req.body.codigo_asesor,
    codigo_asesor_creacion: req.body.codigo_asesor_creacion,
    nombre_asesor: req.body.nombre_asesor,
    correo_asesor: req.body.correo_asesor,
    telefono_asesor: req.body.telefono_asesor,
    zona_asesor: req.body.zona_asesor,
    condicion_pago: req.body.condicion_pago,
    descuento: req.body.descuento,
    lista_precio: req.body.lista_precio,
    notas: req.body.notas,
    sucursal: req.body.sucursal !== undefined ? req.body.sucursal : null,
    prefijo_erp: req.body.prefijo_erp,
    consecutivo_erp: req.body.consecutivo_erp,
    estado: req.body.estado,
    estado_pedido: req.body.estado_pedido,
    estado_pedido_motivo: req.body.estado_pedido_motivo,
    id_pedido: req.body.id_pedido,
    subtotal: req.body.subtotal,
    total: req.body.total
  };
}

function postPedidoFromRec(req) {
  const pedido = getPedidoFromRec(req);
  pedido.idpedido = req.body.idpedido || req.body.id;
  pedido.updated_at = req.body.updated_at;
  return pedido;
}

function post(req, res, next) {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: "Es necesario el token de autenticación"
      });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({
          error: 'Token inválido'
        });
      }

      try {
        let pedido = getPedidoFromRec(req);
        pedido = await pedidos.create(pedido);
        return res.status(201).json(pedido);
      } catch (dbErr) {
        next(dbErr);
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.post = post;

function put(req, res, next) {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: "Es necesario el token de autenticación"
      });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({
          error: 'Token inválido'
        });
      }

      try {
        let pedido = postPedidoFromRec(req);
        pedido.idpedido = req.body.idpedido || req.body.id;

        const updated = await pedidos.update(pedido);

        if (updated) {
          return res.status(200).json({ message: "Pedido actualizado exitosamente" });
        } else {
          return res.status(404).json({ error: "Pedido no encontrado" });
        }
      } catch (dbErr) {
        next(dbErr);
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.put = put;

function del(req, res, next) {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: "Es necesario el token de autenticación"
      });
    }

    token = token.replace('Bearer ', '');

    jwt.verify(token, 'Secret Password', async function(err) {
      if (err) {
        return res.status(401).send({
          error: 'Token inválido'
        });
      }

      try {
        const idpedido = req.body.idpedido || req.body.id;
        const success = await pedidos.delete(idpedido);

        if (success) {
          return res.status(200).json({ message: "Pedido eliminado correctamente" });
        } else {
          return res.status(404).json({ error: "Pedido no encontrado" });
        }
      } catch (dbErr) {
        next(dbErr);
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports.delete = del;