const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
        `
        SELECT SUBSTR(TRD.RC2_FCH,0,6) AS FECHA, 
        SUM(TRD.RC2_VALOR) AS VALOR 
        FROM TKRECIBOSDETALLES TRD 
        WHERE 1 = 1 
        `;
        
async function find(context) {
    let query = baseQuery;
    const binds = {};

    if (context.nit) {
        binds.nit = '%'+context.nit+'%';
        query += `\nAND TRD.RC2_COD LIKE :nit`;
    }

    query += `\nGROUP BY SUBSTR(TRD.RC2_FCH,0,6)`;
    query += `\nORDER BY 1 ASC`;
    const result = await database.simpleExecute(query, binds);
    return result.rows;
}

module.exports.find = find;