const oracledb = require('oracledb');
const database = require('../services/database.js');

// const baseQuery = `
// SELECT 
//   NVL(TRIM(tme.mv_seqk),'00') AS sucursal,
//   SUM(tme.mv_valor) AS valor,
//   (SUM(tme.mv_valor) / (:fechafin - :fechaini) * 30.5) AS valor_mes_aprox
// FROM TIMOVIMIENTOENCAB tme
// WHERE tme.mv_tipo IN ('DV', 'DEE', 'DES', 'DEV')
// AND TRIM(tme.mv_cod) LIKE '%' || TRIM(:nit)
// AND tme.mv_fch_llega > :fechaini
// AND tme.mv_fch_llega < :fechafin
// `;

const baseQuery = `
SELECT 
  NVL(TRIM(tme.mv_seqk),'00') AS sucursal,
  SUM(tme.mv_valor) AS valor,
  (SUM(tme.mv_valor) / (TO_DATE(:fechafin,'YYYYMMDD') - TO_DATE(:fechaini,'YYYYMMDD')) * 30.5) AS valor_mes_aprox
FROM TIMOVIMIENTOENCAB tme
WHERE tme.mv_tipo IN ('DV', 'DEE', 'DES', 'DEV')
AND TRIM(tme.mv_cod) LIKE '%' || TRIM(:nit)
AND TO_DATE(tme.mv_fch_llega,'YYYYMMDD') >= TO_DATE(:fechaini,'YYYYMMDD')
AND TO_DATE(tme.mv_fch_llega,'YYYYMMDD') <= TO_DATE(:fechafin,'YYYYMMDD')
`;


async function find(context) {
  let query = baseQuery;
  const binds = {
    nit: context.nit,
    fechaini: context.fechaini,
    fechafin: context.fechafin
  };

  // if (context.sucursal) {
  //   if (context.sucursal === '00') {
  //     query += ` AND (tme.mv_seqk IS NULL OR TRIM(tme.mv_seqk) = '')`;
  //   } else {
  //     query += ` AND TRIM(tme.mv_seqk) = TRIM(:sucursal)`;
  //     binds.sucursal = context.sucursal;
  //   }
  // }
  if (context.sucursal) {
    if (context.sucursal === '00') {
      query += ` AND (tme.mv_seqk IS NULL OR TRIM(tme.mv_seqk) = '')`;
    } else {
      query += ` AND TRIM(tme.mv_seqk) = TRIM(:sucursal)`;
      binds.sucursal = context.sucursal;
    }
  }  

  query += ` GROUP BY NVL(TRIM(tme.mv_seqk),'00')`;

  const result = await database.simpleExecute(query, binds);
  return result.rows;
}

module.exports.find = find;