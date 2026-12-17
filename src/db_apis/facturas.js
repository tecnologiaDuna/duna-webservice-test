const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery = `
SELECT
  NVL(TRIM(tf.fc_seqk),'00') AS sucursal,
  tf.fc_tipo AS prefijo,
  tf.fc_num AS numero,
  tf.fc_estado AS estado,
  tf.fc_valor AS valor_factura,
  tf.fc_vr_iva AS iva,
  tf.fc_vr_dscto_g AS descuento,
  tf.fc_sal AS saldo,
  tf.fc_fch AS fecha_emision,
  tf.fc_fch_vence AS fecha_vencimiento
FROM tkfacturas tf
WHERE tf.fc_sal > 0
AND TRIM(tf.fc_cod) LIKE '%' || TRIM(:nit)
`;


async function find(context) {
    let query = baseQuery;
  
    const binds = {
      nit: context.nit
    };
  
    if (context.sucursal) {
      if (context.sucursal === '00') {
        query += ` AND (tf.fc_seqk IS NULL OR TRIM(tf.fc_seqk) = '')`;
      } else {
        query += ` AND TRIM(tf.fc_seqk) = TRIM(:sucursal)`;
        binds.sucursal = context.sucursal;
      }
    }
  
    query += ` ORDER BY tf.fc_fch ASC`;
  
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }
  
  module.exports.find = find;
  