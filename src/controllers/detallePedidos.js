const detallepedidos = require('../db_apis/detallePedidos');
const jwt = require('jsonwebtoken');

function get(req, res, next) {
  try {
    const context = {};
    context.idpedido = req.params.idpedido;

    let token = req.headers.token || req.headers.authorization;
    if (!token) {
      return res.status(401).send({
        error: 'Es necesario el token de autenticación'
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
        if (!req.params.idpedido) {
          return res.status(400).send({
            error: 'Debe enviar idpedido'
          });
        }

        const rows = await detallepedidos.find(context);

        if (rows && rows.length > 0) {
          return res.status(200).json(rows);
        } else {
          return res.status(404).send({
            error: 'No se encontraron datos'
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

function getPedidoDetalleFromRec(req) {
  const rawIdPedido = req.body.id_pedido !== undefined ? req.body.id_pedido : req.body.idpedido;

  const pedidoDetalle = {
    id_pedido: rawIdPedido !== undefined ? parseInt(rawIdPedido, 10) : undefined,
    sucursal: req.body.sucursal !== undefined ? req.body.sucursal : null,
    codigo: req.body.codigo || req.body.idref,
    descripcion: req.body.descripcion || req.body.desc_ref || null,
    cantidad: parseInt(req.body.cantidad !== undefined ? req.body.cantidad : req.body.cant, 10),
    es_sugerido: req.body.es_sugerido || null,
    cantidad_bk: parseInt(req.body.cantidad_bk !== undefined ? req.body.cantidad_bk : (req.body.cantbk || 0), 10),
    descuento_porcentaje: parseFloat(req.body.descuento_porcentaje !== undefined ? req.body.descuento_porcentaje : (req.body.dscto || 0)),
    precio: parseFloat(req.body.precio || 0),
    descuento_valor: req.body.descuento_valor !== undefined ? parseFloat(req.body.descuento_valor) : undefined,
    precio_con_descuento: req.body.precio_con_descuento !== undefined ? parseFloat(req.body.precio_con_descuento) : undefined,
    iva: req.body.iva !== undefined ? parseFloat(req.body.iva) : undefined,
    porcentaje_iva: req.body.porcentaje_iva !== undefined ? parseFloat(req.body.porcentaje_iva) : 19,
    subtotal: req.body.subtotal !== undefined ? parseFloat(req.body.subtotal) : undefined,
    lista_precio: String(req.body.lista_precio || req.body.lista || '1'),
    codigo_asesor_creacion: String(req.body.codigo_asesor_creacion || req.body.codusuario || ''),
    precio_1: req.body.precio_1 !== undefined ? parseFloat(req.body.precio_1) : undefined,
    precio_2: req.body.precio_2 !== undefined ? parseFloat(req.body.precio_2) : 0,
    precio_3: req.body.precio_3 !== undefined ? parseFloat(req.body.precio_3) : 0,
    precio_4: req.body.precio_4 !== undefined ? parseFloat(req.body.precio_4) : 0,
    precio_5: req.body.precio_5 !== undefined ? parseFloat(req.body.precio_5) : 0,
    precio_6: req.body.precio_6 !== undefined ? parseFloat(req.body.precio_6) : 0
  };

  return pedidoDetalle;
}

function post(req, res, next) {
  try {
    let token = req.headers.token || req.headers.authorization;

    if (!token) {
      return res.status(401).send({
        error: 'Es necesario el token de autenticación'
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
        let detallepedido = getPedidoDetalleFromRec(req);

        if (!detallepedido.id_pedido || isNaN(detallepedido.id_pedido)) {
          return res.status(400).send({
            error: 'Es necesario enviar un id_pedido válido'
          });
        }

        detallepedido = await detallepedidos.create(detallepedido);
        return res.status(201).json(detallepedido);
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
        error: 'Es necesario el token de autenticación'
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
        let detallepedido = getPedidoDetalleFromRec(req);
        detallepedido.iddetped = parseInt(req.body.iddetped || req.body.id, 10);

        const updated = await detallepedidos.update(detallepedido);

        if (updated !== null) {
          return res.status(200).json({ message: 'Detalle actualizado correctamente' });
        } else {
          return res.status(404).json({ error: 'Detalle de pedido no encontrado' });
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
        error: 'Es necesario el token de autenticación'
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
        const rawIdPedido = req.body.id_pedido !== undefined ? req.body.id_pedido : req.body.idpedido;
        const idpedido = parseInt(rawIdPedido, 10);
        const codigo = req.body.codigo || req.body.idref;

        const success = await detallepedidos.delete(idpedido, codigo);

        if (success) {
          return res.status(200).json({ message: 'Detalle eliminado correctamente' });
        } else {
          return res.status(404).json({ error: 'Detalle de pedido no encontrado' });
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