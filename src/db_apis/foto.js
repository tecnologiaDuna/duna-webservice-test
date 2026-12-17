const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
SELECT ca.foto as rutaFoto
FROM TKCLIENTES TC, CRM_CLIENTES CC, SS_CLIENTE_LP SCL, CRM_ASESORES CA, CRM_COND_PAGO CP
WHERE 1 = 1
AND CA.ZONA = tc.kc_vended
AND CP.COD = scl.forma_pago
`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.nit) {
      binds.nit = '%'+context.nit+'%';
  
      query += `\nAND tc.kc_tercero LIKE :nit`;
      query += `\nAND cc.id LIKE :nit`;
      query += `\nAND scl.idclien LIKE :nit`;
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