const oracledb = require('oracledb');
const database = require('../services/database.js');

const baseQuery =
 `select username,
    password
  from ss_usuarios`;


  async function find(context) {
    let query = baseQuery;
    const binds = {};
  
    if (context.username) {
      binds.username = context.username;
      binds.password = context.password;
  
      query += `\nwhere username = :username`;
      query += `\nand password = :password`;
    }
    else{
        return;
    }
  
    const result = await database.simpleExecute(query, binds);
  
    return result.rows;
  }

  module.exports.find = find;