const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
        `
        SELECT SUM(tme.mv_valor) as valor,((SUM(tme.mv_valor))/(to_date(:fechafin, 'YYYYMMDD')-to_date(:fechaini,'YYYYMMDD'))*30.5) as VALOR_MES_APROX
        FROM TIMOVIMIENTOENCAB tme 
        WHERE tme.mv_tipo IN ('DV', 'DEE', 'DES', 'DEV') 
         
         

        `;
        
async function find(context) {
    let query = baseQuery;
    const binds = {};

    if (context.nit && context.fechaini && context.fechafin) {
        binds.nit = '%'+context.nit+'%';
        binds.fechaini = context.fechaini;
        binds.fechafin = context.fechafin;
        query += `\nAND tme.mv_cod LIKE :nit`;
        query += `\nAND tme.mv_fch_llega > :fechaini`;
        query += `\nAND tme.mv_fch_llega < :fechafin`;
    }
    const result = await database.simpleExecute(query, binds);
    return result.rows;
}

module.exports.find = find;