const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
SELECT 
       TKC.KC_TERCERO AS nit,
       TKC.KC_SEQK AS sucursal,
       CLI.ID AS id,
       TKC.KC_VENDED AS vendedor,
       CAS.NOMBRE AS nombre_vendedor,
       CAS.TELEFONO AS celular_vendedor,
       CAS.EMAIL AS email_vendedor,
       CAS.FOTO AS fotoAsesor,
       TKC.KC_NOM AS nombre,
       TKC.KC_RAZON AS razon_social,
       TKC.KC_DIR_INT AS email,
       TKC.KC_TEL1 AS telefono,
       TKC.KC_DIR1 AS direccion,
       TKC.KC_DIR2 AS direccion2,
       TKC.KC_CIU AS ciudad,
       SSL.LISTA_PRECIO,
       SSL.FORMA_PAGO,
       CCP.DIAS AS dias,
       CCP.DESCUENTO AS descuento,
       CCP.DESCRIPCION AS descripcion
FROM TKCLIENTES TKC

LEFT JOIN CRM_CLIENTES CLI 
    ON CLI.NIT = TKC.KC_TERCERO
    AND (
        (TKC.KC_SEQK IS NULL AND (CLI.SEC IS NULL OR CLI.SEC = ''))
        OR
        (TKC.KC_SEQK IS NOT NULL AND CLI.SEC = TKC.KC_SEQK)
    )

LEFT JOIN (
    SELECT
        IDCLIEN,
        MAX(LISTA_PRECIO) AS LISTA_PRECIO,
        MAX(FORMA_PAGO) AS FORMA_PAGO
    FROM SS_CLIENTE_LP
    GROUP BY IDCLIEN
) SSL
ON SSL.IDCLIEN = TKC.KC_TERCERO

LEFT JOIN CRM_ASESORES CAS ON CAS.ZONA = TKC.KC_VENDED
LEFT JOIN CRM_COND_PAGO CCP ON SSL.FORMA_PAGO = CCP.COD
WHERE TKC.KC_ACTIVO = 'A'
`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.nit) {
      binds.nit = '%'+context.nit+'%';
  

      query += `\nAND TKC.KC_TERCERO LIKE :nit`;
      //query += `\nAND ROWNUM <= 2`;
      query += `\nORDER BY CLI.ID ASC`;
    }

    if (context.telefono) {
      binds.telefono = '%'+context.telefono+'%';
  
      query += `\nAND tc.kc_tel1 LIKE :telefono`;
    }
    console.log('Aja: '+query);
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;