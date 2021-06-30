const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `
        SELECT * FROM CRM_USUARIOS
`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.id) {
      binds.id = context.id;
  
      query += `\nWHERE id = :id`;
    }
  
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;