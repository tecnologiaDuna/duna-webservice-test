const oracledb = require('oracledb');
const database = require('../services/database');

const baseQuery = `SELECT * FROM TXCIUDADES WHERE 1 = 1`;

async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.ci_ciudad) {
        context.ci_ciudad = context.ci_ciudad.toUpperCase();
        binds.ci_ciudad = '%'+context.ci_ciudad+'%';
    
        query += `\nAND ci_ciudad LIKE :ci_ciudad`;
    }

    if (context.ci_cod_ciudad) {
      binds.ci_cod_ciudad = context.ci_cod_ciudad;
  
      query += `\nAND ci_cod_ciudad = :ci_cod_ciudad`;
    }

    if (context.ci_dept) {
        binds.ci_dept = '%'+context.ci_dept+'%';
    
        query += `\nAND ci_dept LIKE :ci_dept`;
    }
    console.log('Aqui jueee '+query);
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;