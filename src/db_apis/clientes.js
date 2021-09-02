const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
SELECT tc.kc_tercero as nit,
cc.id as id,
tc.kc_vended as vendedor,
tc.kc_nom as nombre,
tc.kc_razon as razon_social,
tc.kc_dir_int as email,
tc.kc_tel1 as telefono,
tc.kc_dir1 as direccion,
tc.kc_dir2 as direccion2,
scl.lista_precio,
scl.forma_pago,
tc.kc_ciu as ciudad

FROM TKCLIENTES TC, CRM_CLIENTES CC, SS_CLIENTE_LP SCL
WHERE 1 = 1`;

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