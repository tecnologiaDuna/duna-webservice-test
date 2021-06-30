const database = require('../services/database');


const baseQuery = `
SELECT mv_tipo as prefijo, 
        mv_num as numero, 
        mv_fch as fecha, 
        mv_valor as valor 
FROM TIMOVIMIENTOENCAB 
WHERE MV_TIPO IN ('DV', 'DEE', 'DES', 'DEV') 

`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.nit) {
      binds.nit = '%'+context.nit+'%';
      query += `\nAND MV_COD LIKE :nit`;
    }else{
        return;
    }
    console.log('nit: '+binds.nit);
    console.log('Aja: '+query);
    const result = await database.simpleExecute(query, binds);
    return result.rows;
  }


  module.exports.find = find;