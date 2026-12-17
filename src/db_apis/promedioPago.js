const database = require('../services/database');

const baseQuery = `
SELECT
    C.KC_TERCERO   AS CLIENTE,
    C.KC_SEQK      AS SUCURSAL,
    C.KC_NOM       AS NOMBRE_CLIENTE,
    C.KC_RAZON     AS RAZON_SOCIAL,
    C.KC_CIU       AS CIUDAD,
    NVL(P.DIAS, 0) AS DIAS
FROM TKCLIENTES C

LEFT JOIN (
    SELECT
        FC_cod AS kc_tercero,
        FC_seqk AS kc_seqk,
        ROUND(AVG(dias_calculados)) AS DIAS
    FROM (
        SELECT
            FC_cod,
            FC_seqk,
            NVL(FUX_CALCULAR_DIAS_VENCIDO(FC_FCH, FC_FCH_REC), 0) AS dias_calculados,
            ROW_NUMBER() OVER (
                PARTITION BY FC_cod, FC_seqk
                ORDER BY FC_FCH DESC
            ) AS rn
        FROM TKFACTURAS
        WHERE FC_TIPO = 'FEE'
        AND FC_FCH IS NOT NULL
        AND FC_FCH_REC IS NOT NULL
        AND FC_FCH_REC > 0
    ) sub
    WHERE rn <= 3
    GROUP BY FC_cod, FC_seqk
) P
    ON P.kc_tercero = C.KC_TERCERO
   AND P.kc_seqk    = C.KC_SEQK

WHERE C.KC_ACTIVO = 'A'
AND (:nit IS NULL OR TRIM(C.KC_TERCERO) LIKE '%' || TRIM(:nit))

ORDER BY C.KC_TERCERO, C.KC_SEQK
`;

async function find(context) {
  let query = baseQuery;
  const binds = {
    nit: context.nit || null
  };

  console.log('NIT enviado:', binds.nit);
  const result = await database.simpleExecute(query, binds);
  return result.rows;
}

module.exports.find = find;
