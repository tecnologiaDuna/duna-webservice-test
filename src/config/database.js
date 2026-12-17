// module.exports = {
//   hrPool: {
//     user: "DUNA",
//     password: "duna",
//     connectString: "192.168.233.29/XE",
//     poolMin: 10,
//     poolMax: 10,
//     poolIncrement: 0
//   }
// };

module.exports = {
  hrPool: {
    user: "duna",
    password: "duna2017",
    connectString: "192.168.233.15/DUNA",
    poolMin: 2,
    poolMax: 5,
    poolIncrement: 1
  },
  // Nueva configuración para MySQL
  // mysqlPool: {
  //   host: '192.168.233.36',
  //   user: 'neox_pruebas',
  //   password: '4s4h76_8++00-',
  //   database: 'prueba_neox_',
  //   port: 3306,
  //   waitForConnections: true,
  //   connectionLimit: 10,
  //   queueLimit: 0,
  //   allowPublicKeyRetrieval: true
  // }
  mysqlPool: {
    host: '192.168.233.36',
    user: 'neox',
    password: '4s4h76_8++00-',
    database: 'neox_',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    allowPublicKeyRetrieval: true
  }
};
