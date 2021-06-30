const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
        `
        SELECT SUBSTR(TF.FC_FCH,0,6) AS FECHA, 
        SUM(TF.FC_VALOR) AS VALOR 
        FROM TKFACTURAS TF 
        WHERE 1 = 1 
        `;
        
async function find(context) {
    let query = baseQuery;
    const binds = {};

    if (context.nit && context.fechaini && context.fechafin) {
        binds.nit = '%'+context.nit+'%';
        binds.fechaini = context.fechaini;
        binds.fechafin = context.fechafin;
        query += `\nAND TF.FC_COD LIKE :nit`;
        query += `\nAND TF.FC_FCH > :fechaini`;
        query += `\nAND TF.FC_FCH < :fechafin`;
    }

    query += `\nGROUP BY SUBSTR(TF.FC_FCH,0,6)`;
    query += `\nORDER BY 1 ASC`;
    console.log('Query: '+query);
    console.log('Nit: '+binds.nit);
    console.log('fecha1: '+binds.fechaini);
    console.log('fecha2: '+binds.fechafin);
    const result = await database.simpleExecute(query, binds);
    return result.rows;
}

module.exports.find = find;