const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `SELECT cp.idref as codigo,
cp.descripcion as nombre_producto,
substr(cp.idref, 1, 2) as cod_categoria, 
tg.gr_nom as nombre_categoria, 
csi.stock as cantidad_inventario, 
cp.precio0 as precio1,
cp.impto as iva
FROM crm_productos cp, tigrupos tg, crm_stockitem csi
WHERE SUBSTR(cp.idref, 1, 2) = tg.gr_grupo
AND csi.idref = cp.idref
AND csi.stock > 0`;


async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.codigo) {
      binds.codigo = context.codigo;
      query += `\nAND codigo = :codigo`;
    }
    
    if (context.descripcion) {
      binds.descripcion = '%'+context.descripcion+'%';
      console.log("Variable que llega: "+binds.descripcion);
      query += `\nAND cp.descripcion LIKE UPPER(:descripcion)`;
    }
    if (context.categoria) {
      binds.categoria = '%'+context.categoria+'%';
      query += `\nAND cp.idref LIKE UPPER(:categoria)`;
    }
    if (context.linea) {
      binds.linea = '%'+context.linea+'%';
      query += `\nAND cp.linea LIKE UPPER(:linea)`;
    }
    console.log("aqui jueee: "+query);
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;