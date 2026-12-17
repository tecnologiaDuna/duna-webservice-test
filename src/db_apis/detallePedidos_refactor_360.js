const database = require('../services/database');

const baseQuery = `
  SELECT 
    d.id AS IDPEDDET,
    p.consecutivo_erp AS IDPEDIDO,
    d.codigo AS IDREF,
    d.descripcion AS DESC_REF,
    d.cantidad AS CANT,
    d.precio AS PRECIO,
    d.descuento_porcentaje AS DESC_PORCENTAJE,
    d.descuento_valor AS DESCUENTO_VALOR,
    d.subtotal AS DES_SUBTOTAL,
    19 AS IMPTO,
    d.iva AS VALOR_IVA,
    d.cantidad_bk AS CANTBK,
    d.lista_precio AS LISTA,
    d.codigo_asesor_creacion AS CODUSUARIO,
    NULL AS CONDPAGO,
    NULL AS PARTIDA_ARANCELARIA,
    NULL AS CATEGORIA
  FROM pedido_detalles d
  INNER JOIN pedidos p ON d.id_pedido = p.id
`;

async function find(context) {
  let query = baseQuery;
  const binds = [];

  if (context.idpedido) {
    binds.push(parseInt(context.idpedido, 10));
    query += ` WHERE p.consecutivo_erp = ?`;
  } else {
    return null;
  }

  try {
    const result = await database.simpleExecuteMysql(query, binds);
    return result.rows;
  } catch (err) {
    console.error('--- ERROR ESPECÍFICO EN CONSULTA MYSQL ---', err);
    throw err; // Permite que Express maneje o imprima el error
  }
}

module.exports.find = find;

const createSql = `
  INSERT INTO pedido_detalles (
    id_pedido, codigo, cantidad, descuento_porcentaje, iva, precio, cantidad_bk, lista_precio
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`;

async function create(detped) {
  const binds = [
    detped.id_pedido,
    detped.codigo,
    detped.cantidad,
    detped.descuento_porcentaje || 0,
    19,
    detped.precio,
    detped.cantidad_bk,
    detped.lista_precio
  ];

  const result = await database.simpleExecuteMysql(createSql, binds);
  
  return {
    idpeddet: result.insertId,
    ...detped
  };
}

module.exports.create = create;

const updateSql = `
  UPDATE pedido_detalles
  SET cantidad = ?
  WHERE id_pedido = ? AND codigo = ?
`;

async function update(ped) {
  const binds = [ped.cantidad, ped.id_pedido, ped.codigo];
  const result = await database.simpleExecuteMysql(updateSql, binds);

  return result.affectedRows >= 1 ? true : null;
}

module.exports.update = update;

const deleteSql = `
  DELETE FROM pedido_detalles
  WHERE id_pedido = ? AND codigo = ?
`;

async function del(idpedido, codigo) {
  const binds = [idpedido, codigo];
  const result = await database.simpleExecuteMysql(deleteSql, binds);

  return result.affectedRows >= 1;
}

module.exports.delete = del;