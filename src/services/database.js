const oracledb = require('oracledb');
const mysql = require('mysql2/promise');
const dbConfig = require('../config/database.js');

let mysqlPool;

if (process.platform === 'linux') {
  oracledb.initOracleClient({libDir: '/opt/oracle/instantclient_21_1'});
} else if (process.platform === 'win32') {
  oracledb.initOracleClient({libDir: 'C:\\oracle\\instantclient_19_8'});
}

async function initialize() {
  // Pool de Oracle
  try {
    await oracledb.createPool(dbConfig.hrPool);
    console.log('Pool Oracle inicializado.');
  } catch (err) {
    console.error('Error al inicializar pool Oracle:', err);
  }

  // Pool de MySQL
  try {
    mysqlPool = mysql.createPool(dbConfig.mysqlPool);
    console.log('Pool MySQL inicializado.');
  } catch (err) {
    console.error('Error al inicializar pool MySQL:', err);
  }
}

module.exports.initialize = initialize;

async function close() {
  try {
    if (oracledb.getPool()) await oracledb.getPool().close(0);
  } catch (err) {
    console.error('Error al cerrar Oracle:', err);
  }

  try {
    if (mysqlPool) await mysqlPool.end();
  } catch (err) {
    console.error('Error al cerrar MySQL:', err);
  }
}

module.exports.close = close;

// Método para Oracle
async function simpleExecute(statement, binds = [], opts = {}) {
  let conn;
  let result = [];
  opts.outFormat = oracledb.OBJECT;

  try {
    conn = await oracledb.getConnection();
    result = await conn.execute(statement, binds, opts);
    return result;
  } catch (err) {
    console.error('Error Oracle:', err);
    throw err;
  } finally {
    if (conn) {
      try {
        await conn.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
}

module.exports.simpleExecute = simpleExecute;

// Método para MySQL
async function simpleExecuteMysql(statement, binds = []) {
  if (!mysqlPool) {
    throw new Error('El pool de MySQL no se encuentra inicializado.');
  }

  try {
    //const [rows] = await mysqlPool.execute(statement, binds);
    const [rows] = await mysqlPool.query(statement, binds);
    return {
      rows: Array.isArray(rows) ? rows : [],
      affectedRows: rows ? rows.affectedRows : undefined,
      insertId: rows ? rows.insertId : undefined,
      outBinds: {
        idpeddet: rows && rows.insertId ? [rows.insertId] : [],
        rowcount: rows && rows.affectedRows !== undefined ? rows.affectedRows : 0
      }
    };
  } catch (err) {
    console.error('Error MySQL:', err);
    throw err;
  }
}

module.exports.simpleExecuteMysql = simpleExecuteMysql;