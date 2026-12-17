const database = require('../services/database');

/**
 * Consulta de pedidos
 */
const baseQuery = `
  SELECT
    COALESCE(prefijo_erp, tipo_documento, 'PDC') AS docto,
    id AS codigo,
    consecutivo_erp,
    id_pedido,
    nit_cliente,
    nombre_cliente,
    sucursal,
    created_at AS fecha_creacion,
    updated_at AS fecha_actualizacion,
    estado AS estado_cartera,
    estado AS estado_bodega,
    estado_pedido AS nombre_estado,
    subtotal AS valor_pedido_bruto,
    descuento AS porcentaje_descuento,
    subtotal AS valor_pedido_descuento,
    ROUND((total - subtotal), 2) AS valor_iva,
    total AS valor_pedido_iva
  FROM pedidos_web
  WHERE (eliminado IS NULL OR eliminado = 0)
`;

async function find(context) {
  let query = baseQuery;
  const binds = [];

  if (context.idpedido && context.tipodoc) {
    binds.push(context.idpedido, context.idpedido, context.idpedido);
    query += ` AND (id = ? OR consecutivo_erp = ? OR id_pedido = ?)`;

    binds.push(context.tipodoc, context.tipodoc);
    query += ` AND (tipo_documento = ? OR prefijo_erp = ?)`;
  } else if (context.idpedido) {
    binds.push(context.idpedido, context.idpedido, context.idpedido);
    query += ` AND (id = ? OR consecutivo_erp = ? OR id_pedido = ?)`;
  }

  if (context.nit) {
    binds.push('%' + context.nit + '%');
    query += ` AND nit_cliente LIKE ?`;
  }

  query += ` ORDER BY id DESC`;

  const result = await database.simpleExecuteMysql(query, binds);
  return result;
}

module.exports.find = find;

/**
 * Creación de pedido en MySQL
 */
const createSql = `
  INSERT INTO pedidos_web (
    tipo_documento,
    nit_cliente,
    digito_verificacion,
    nombre_cliente,
    razon_social_cliente,
    correo_cliente,
    ciudad_cliente,
    departamento_cliente,
    direccion_envio,
    codigo_asesor,
    codigo_asesor_creacion,
    nombre_asesor,
    correo_asesor,
    telefono_asesor,
    zona_asesor,
    condicion_pago,
    descuento,
    lista_precio,
    notas,
    sucursal,
    prefijo_erp,
    consecutivo_erp,
    estado,
    estado_pedido,
    estado_pedido_motivo,
    id_pedido,
    subtotal,
    total,
    eliminado,
    created_at,
    updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW()
  )
`;

async function create(ped) {
  const sucursalVal = ped.sucursal !== undefined && ped.sucursal !== null && String(ped.sucursal).trim() !== ''
    ? String(ped.sucursal).trim()
    : null;

  const binds = [
    ped.tipo_documento || ped.tipodoc || 'PDC',
    ped.nit_cliente || ped.idclien || '',
    ped.digito_verificacion || '',
    ped.nombre_cliente || '',
    ped.razon_social_cliente || '',
    ped.correo_cliente || '',
    ped.ciudad_cliente || '',
    ped.departamento_cliente || '',
    ped.direccion_envio || ped.direnvio || '',
    ped.codigo_asesor !== undefined && ped.codigo_asesor !== null ? String(ped.codigo_asesor) : (ped.codvendedor !== undefined && ped.codvendedor !== null ? String(ped.codvendedor) : ''),
    ped.codigo_asesor_creacion !== undefined && ped.codigo_asesor_creacion !== null ? String(ped.codigo_asesor_creacion) : (ped.usuariocrea !== undefined && ped.usuariocrea !== null ? String(ped.usuariocrea) : ''),
    ped.nombre_asesor || '',
    ped.correo_asesor || '',
    ped.telefono_asesor || '',
    ped.zona_asesor || '',
    ped.condicion_pago !== undefined && ped.condicion_pago !== null ? String(ped.condicion_pago) : (ped.condpago !== undefined && ped.condpago !== null ? String(ped.condpago) : ''),
    ped.descuento || ped.dscto || 0.00,
    ped.lista_precio !== undefined && ped.lista_precio !== null ? String(ped.lista_precio) : (ped.listaprecios !== undefined && ped.listaprecios !== null ? String(ped.listaprecios) : ''),
    ped.notas || (ped.obscarte ? 'PEDIDO WEB - ' + ped.obscarte : ''),
    sucursalVal,
    ped.prefijo_erp || 'PDC',
    ped.consecutivo_erp || '',
    ped.estado !== undefined ? ped.estado : 1,
    ped.estado_pedido || 'pendiente_aprobacion_cartera',
    ped.estado_pedido_motivo || '',
    ped.id_pedido || '',
    ped.subtotal || 0.00,
    ped.total || 0.00
  ];

  const result = await database.simpleExecuteMysql(createSql, binds);

  const nuevoPedido = Object.assign({}, ped);
  nuevoPedido.sucursal = sucursalVal;
  nuevoPedido.id = result.insertId;
  nuevoPedido.idpedido = result.insertId;

  return nuevoPedido;
}

module.exports.create = create;

/**
 * Actualización de pedido
 */
const updateSql = `
  UPDATE pedidos_web
  SET 
    direccion_envio = ?,
    sucursal = ?,
    consecutivo_erp = ?,
    updated_at = NOW()
  WHERE id = ? OR consecutivo_erp = ?
`;

async function update(ped) {
  const sucursalVal = ped.sucursal !== undefined && ped.sucursal !== null && String(ped.sucursal).trim() !== ''
    ? String(ped.sucursal).trim()
    : null;

  const binds = [
    ped.direccion_envio || ped.direnvio || '',
    sucursalVal,
    ped.consecutivo_erp || ped.docdef || ped.idpedido || '',
    ped.idpedido || ped.id,
    ped.idpedido || ped.id
  ];

  const result = await database.simpleExecuteMysql(updateSql, binds);

  if (result && result.affectedRows > 0) {
    return true;
  } else {
    return null;
  }
}

module.exports.update = update;

/**
 * Eliminación lógica de pedido
 */
const deleteSql = `
  UPDATE pedidos_web
  SET eliminado = 1, updated_at = NOW()
  WHERE id = ? OR consecutivo_erp = ?
`;

async function del(idpedido) {
  const binds = [idpedido, idpedido];
  const result = await database.simpleExecuteMysql(deleteSql, binds);

  return result && result.affectedRows > 0;
}

module.exports.delete = del;