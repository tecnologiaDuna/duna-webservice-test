const database = require('../services/database');
 
const baseQuery = `
SELECT
    NVL(TRIM(ANT_seqk),'00') AS sucursal,
    ANT_TIPO || ' ' || ANT_NUM AS tipo_numero,
    'ANTICIPO' AS nombre_documento,
    ANT_FCH AS fecha,
    ANT_SALDO AS creditos,
    ANT_COD AS codigo_kc
FROM TKANTICIPOS
WHERE ANT_saldo > 0
AND TRIM(ANT_COD) LIKE '%' || TRIM(:nit)
`;


async function find(context) {
    let query = baseQuery;
  
    const binds = {
      nit: context.nit
    };
  
    if (context.sucursal) {
      if (context.sucursal === '00') {
        query += ` AND (ANT_seqk IS NULL OR TRIM(ANT_seqk) = '')`;
      } else {
        query += ` AND TRIM(ANT_seqk) = TRIM(:sucursal)`;
        binds.sucursal = context.sucursal;
      }
    }
  
    query += ` ORDER BY ANT_FCH ASC`;
  
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }
  
  module.exports.find = find;
  