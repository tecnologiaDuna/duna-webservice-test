const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
        `
        SELECT SUBSTR(TF.FC_FCH,0,4) AS FECHA, 
        SUM(TF.FC_VALOR) AS VALOR 
        FROM TKFACTURAS TF 
        WHERE 1 = 1 
        `;
        
async function find(context) {
    let query = baseQuery;
    const binds = {};

    if (context.nit) {
        binds.nit = '%'+context.nit+'%';
        query += `\nAND TF.FC_COD LIKE :nit`;
    }

    query += `\nGROUP BY SUBSTR(TF.FC_FCH,0,4)`;
    query += `\nORDER BY 1 ASC`;
    const result = await database.simpleExecute(query, binds);
    return result.rows;
}

module.exports.find = find;