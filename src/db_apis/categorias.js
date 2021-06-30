const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
        SELECT gr_grupo as codigo, gr_nom as descripcion FROM TIGRUPOS
`;

async function find() {
    let query = baseQuery;
  
    const result = await database.simpleExecute(query);
  
    return result.rows;
}

module.exports.find = find;