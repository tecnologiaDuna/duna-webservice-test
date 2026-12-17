const database = require('../services/database');

const baseQuery = `
  SELECT 
    d.id AS IDPEDDET,
    p.consecutivo_erp AS IDPEDIDO,
    d.id_pedido AS ID_PEDIDO_WEB,
    p.sucursal AS SUCURSAL,
    d.codigo AS IDREF,
    d.descripcion AS DESC_REF,
    d.cantidad AS CANT,
    d.es_sugerido AS ES_SUGERIDO,
    d.precio AS PRECIO,
    d.descuento_porcentaje AS DESC_PORCENTAJE,
    d.descuento_valor AS DESCUENTO_VALOR,
    d.precio_con_descuento AS PRECIO_CON_DESCUENTO,
    d.subtotal AS DES_SUBTOTAL,
    19 AS IMPTO,
    d.iva AS VALOR_IVA,
    d.cantidad_bk AS CANTBK,
    d.lista_precio AS LISTA,
    d.codigo_asesor_creacion AS CODUSUARIO,
    d.precio_1 AS PRECIO_1,
    d.precio_2 AS PRECIO_2,
    d.precio_3 AS PRECIO_3,
    d.precio_4 AS PRECIO_4,
    d.precio_5 AS PRECIO_5,
    d.precio_6 AS PRECIO_6,
    NULL AS CONDPAGO,
    NULL AS PARTIDA_ARANCELARIA,
    NULL AS CATEGORIA
  FROM pedido_web_detalles d
  INNER JOIN pedidos_web p ON d.id_pedido = p.id
`;

async function find(context) {
  let query = baseQuery;
  const binds = [];

  if (context.idpedido) {
    binds.push(context.idpedido, context.idpedido);
    query += ` WHERE (p.consecutivo_erp = ? OR d.id_pedido = ?)`;
  } else {
    return null;
  }

  try {
    const result = await database.simpleExecuteMysql(query, binds);
    return result.rows || result;
  } catch (err) {
    console.error('--- ERROR ESPECÍFICO EN CONSULTA MYSQL ---', err);
    throw err;
  }
}

module.exports.find = find;

const createSql = `
  INSERT INTO pedido_web_detalles (
    id_pedido,
    codigo,
    descripcion,
    cantidad,
    es_sugerido,
    cantidad_bk,
    descuento_porcentaje,
    precio,
    descuento_valor,
    precio_con_descuento,
    iva,
    subtotal,
    lista_precio,
    codigo_asesor_creacion,
    precio_1,
    precio_2,
    precio_3,
    precio_4,
    precio_5,
    precio_6,
    created_at,
    updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
    NOW(), NOW()
  )
`;

async function create(detped) {
  const cantidad = Number(detped.cantidad || 0);
  const precio = Number(detped.precio || 0);
  const descPorcentaje = Number(detped.descuento_porcentaje || 0);
  const porcentajeIva = detped.porcentaje_iva !== undefined ? Number(detped.porcentaje_iva) : 19;

  const descuentoValor = detped.descuento_valor !== undefined
    ? Number(detped.descuento_valor)
    : Number(((precio * descPorcentaje) / 100).toFixed(2));

  const precioConDescuento = detped.precio_con_descuento !== undefined
    ? Number(detped.precio_con_descuento)
    : Number((precio - descuentoValor).toFixed(2));

  const baseGravable = precioConDescuento * cantidad;

  const valorIva = detped.iva !== undefined
    ? Number(detped.iva)
    : Number(((baseGravable * porcentajeIva) / 100).toFixed(2));

  const subtotalLinea = detped.subtotal !== undefined
    ? Number(detped.subtotal)
    : Number((baseGravable + valorIva).toFixed(2));

  const binds = [
    detped.id_pedido,
    detped.codigo || detped.idref || '',
    detped.descripcion || detped.desc_ref || null,
    cantidad,
    detped.es_sugerido || null,
    Number(detped.cantidad_bk || detped.cantbk || 0),
    descPorcentaje,
    precio,
    descuentoValor,
    precioConDescuento,
    valorIva,
    subtotalLinea,
    String(detped.lista_precio || detped.lista || '1'),
    String(detped.codigo_asesor_creacion || detped.codusuario || ''),
    Number(detped.precio_1 || precio),
    Number(detped.precio_2 || 0),
    Number(detped.precio_3 || 0),
    Number(detped.precio_4 || 0),
    Number(detped.precio_5 || 0),
    Number(detped.precio_6 || 0)
  ];

  const result = await database.simpleExecuteMysql(createSql, binds);

  // Consultar sucursal desde la cabecera del pedido (o usar la enviada en el request)
  let sucursal = detped.sucursal !== undefined ? detped.sucursal : null;
  if (sucursal === null && detped.id_pedido) {
    const cabRows = await database.simpleExecuteMysql(
      'SELECT sucursal FROM pedidos_web WHERE id = ? LIMIT 1',
      [detped.id_pedido]
    );
    const rows = cabRows.rows || cabRows;
    if (rows && rows.length > 0) {
      sucursal = rows[0].sucursal ?? null;
    }
  }

  return {
    id: result.insertId,
    idpeddet: result.insertId,
    sucursal: sucursal,
    ...detped,
    descuento_valor: descuentoValor,
    precio_con_descuento: precioConDescuento,
    iva: valorIva,
    subtotal: subtotalLinea
  };
}

module.exports.create = create;

const updateSql = `
  UPDATE pedido_web_detalles
  SET 
    cantidad = ?,
    cantidad_bk = ?,
    descuento_porcentaje = ?,
    precio = ?,
    descuento_valor = ?,
    precio_con_descuento = ?,
    iva = ?,
    subtotal = ?,
    updated_at = NOW()
  WHERE id_pedido = ? AND codigo = ?
`;

async function update(ped) {
  const cantidad = Number(ped.cantidad || 0);
  const precio = Number(ped.precio || 0);
  const descPorcentaje = Number(ped.descuento_porcentaje || 0);
  const porcentajeIva = ped.porcentaje_iva !== undefined ? Number(ped.porcentaje_iva) : 19;

  const descuentoValor = ped.descuento_valor !== undefined
    ? Number(ped.descuento_valor)
    : Number(((precio * descPorcentaje) / 100).toFixed(2));

  const precioConDescuento = ped.precio_con_descuento !== undefined
    ? Number(ped.precio_con_descuento)
    : Number((precio - descuentoValor).toFixed(2));

  const baseGravable = precioConDescuento * cantidad;

  const valorIva = ped.iva !== undefined
    ? Number(ped.iva)
    : Number(((baseGravable * porcentajeIva) / 100).toFixed(2));

  const subtotalLinea = ped.subtotal !== undefined
    ? Number(ped.subtotal)
    : Number((baseGravable + valorIva).toFixed(2));

  const binds = [
    cantidad,
    Number(ped.cantidad_bk || 0),
    descPorcentaje,
    precio,
    descuentoValor,
    precioConDescuento,
    valorIva,
    subtotalLinea,
    ped.id_pedido,
    ped.codigo
  ];

  const result = await database.simpleExecuteMysql(updateSql, binds);

  return result && result.affectedRows >= 1 ? true : null;
}

module.exports.update = update;

const deleteSql = `
  DELETE FROM pedido_web_detalles
  WHERE id_pedido = ? AND codigo = ?
`;

async function del(idpedido, codigo) {
  const binds = [idpedido, codigo];
  const result = await database.simpleExecuteMysql(deleteSql, binds);

  return result && result.affectedRows >= 1;
}

module.exports.delete = del;