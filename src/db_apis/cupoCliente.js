const database = require('../services/database');


const baseQuery = `
  SELECT tc.kc_cupo as cupo,
  tc.kc_salact as gastado,
  (tc.kc_cupo - tc.kc_salact) as saldo
  FROM tkclientes tc
  WHERE 1 = 1
`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.nit) {
      binds.nit = '%'+context.nit+'%';
      query += `\nAND tc.kc_tercero LIKE :nit`;
    }else{
        return;
    }
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }


  module.exports.find = find;