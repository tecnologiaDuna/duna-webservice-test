const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery = `
SELECT 
  NVL(TRIM(TF.FC_SEQK),'00') AS sucursal,
  SUBSTR(TF.FC_FCH,1,6) AS fecha,
  SUM(TF.FC_VALOR) AS valor
FROM TKFACTURAS TF
WHERE TRIM(TF.FC_COD) LIKE '%' || TRIM(:nit)
AND TO_DATE(TF.FC_FCH,'YYYYMMDD') >= TO_DATE(:fechaini,'YYYYMMDD')
AND TO_DATE(TF.FC_FCH,'YYYYMMDD') <= TO_DATE(:fechafin,'YYYYMMDD')
`;

        
async function find(context) {
    let query = baseQuery;
  
    const binds = {
      nit: context.nit,
      fechaini: context.fechaini,
      fechafin: context.fechafin
    };
  
    if (context.sucursal) {
      if (context.sucursal === '00') {
        query += ` AND (TF.FC_SEQK IS NULL OR TRIM(TF.FC_SEQK) = '')`;
      } else {
        query += ` AND TRIM(TF.FC_SEQK) = TRIM(:sucursal)`;
        binds.sucursal = context.sucursal;
      }
    }
  
    query += `
      GROUP BY NVL(TRIM(TF.FC_SEQK),'00'), SUBSTR(TF.FC_FCH,1,6)
      ORDER BY fecha ASC
    `;
  
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }
  
  module.exports.find = find;
  