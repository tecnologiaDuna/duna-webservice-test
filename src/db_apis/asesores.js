const database = require('../services/database');

const baseQuery = `SELECT * FROM CRM_ASESORES`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.zona) {
      binds.zona = context.zona;
      query += `\nWHERE ZONA = :zona`;
    }
  
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;