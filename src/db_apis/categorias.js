const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
        SELECT GR_GRUPO codigo, 
        GR_NOM descripcion
        FROM TIGRUPOS
        WHERE GR_GRUPO 
        IN ('A1','B2','C3','D4','E5','F6','G7','H8','I9','J1','K2','L3','M4','N5','O6','P7','Q8')
`;

async function find() {
    let query = baseQuery;
  
    const result = await database.simpleExecute(query);
  
    return result.rows;
}

module.exports.find = find;