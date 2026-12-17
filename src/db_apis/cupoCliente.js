const database = require('../services/database');


const baseQuery = `
SELECT 
  tc.kc_tercero,
  tc.kc_seqk,
  tc.kc_cupo AS cupo,

  NVL((
      SELECT SUM(c.saldo)
      FROM CRM_VCARTERA c
      WHERE REGEXP_SUBSTR(c.idclien,'[^-]+',1,1) = TRIM(tc.kc_tercero)
        AND REGEXP_SUBSTR(c.idclien,'[^-]+',1,3) = '01'
        AND NVL(
              TRIM(REGEXP_SUBSTR(c.idclien,'[^-]+',1,2)),
              '00'
            )
            =
            NVL(
              LPAD(TRIM(tc.kc_seqk),2,'0'),
              '00'
            )
  ),0) AS gastado,

  (tc.kc_cupo - 
      NVL((
          SELECT SUM(c.saldo)
          FROM CRM_VCARTERA c
          WHERE REGEXP_SUBSTR(c.idclien,'[^-]+',1,1) = TRIM(tc.kc_tercero)
            AND REGEXP_SUBSTR(c.idclien,'[^-]+',1,3) = '01'
            AND NVL(
                  TRIM(REGEXP_SUBSTR(c.idclien,'[^-]+',1,2)),
                  '00'
                )
                =
                NVL(
                  LPAD(TRIM(tc.kc_seqk),2,'0'),
                  '00'
                )
      ),0)
  ) AS saldo

FROM tkclientes tc
WHERE TRIM(tc.kc_tercero) LIKE '%' || TRIM(:nit)
`;


async function find(context) {
  let query = baseQuery;
  const binds = { nit: context.nit };

  if (context.sucursal) {
    if (context.sucursal === '00') {
      query += ` AND (tc.kc_seqk IS NULL OR TRIM(tc.kc_seqk) = '')`;
    } else {
      query += ` AND TRIM(tc.kc_seqk) = TRIM(:sucursal)`;
      binds.sucursal = context.sucursal;
    }
  }

  query += ` ORDER BY NVL(tc.kc_seqk,'00')`;

  const result = await database.simpleExecute(query, binds);
  return result.rows;
}


module.exports.find = find;
