const http = require('http');
const express = require('express');
const morgan = require('morgan');
const webServerConfig = require('../config/web-server.js');
const router = require('./router.js');
var bodyParser = require('body-parser');



let httpServer;

function initialize() {
  return new Promise((resolve, reject) => {

    const express = require('express');
    
    const app = express();

    const path = require('path');

    app.use('/archivos-temporales', express.static(
     path.join(__dirname, '../public/archivos-temporales')
    ));


    httpServer = http.createServer(app);

    // Combines logging info from request and response
    app.use(morgan('combined'));

    // Parse incoming JSON requests and revive JSON.
    app.use(express.json({
      limit: '50mb',
      reviver: reviveJson
    }));

    app.use(bodyParser.urlencoded({
      extended: false,
      limit: '50mb'
    }));

    app.use(bodyParser.json({
      limit:'50mb'
    }));

    // Mount the router at /api so all its routes start with /api
    app.use('/', router);

    httpServer.listen(webServerConfig.port)
      .on('listening', () => {
        console.log(`Web server listening on localhost:${webServerConfig.port}`);

        resolve();
      })
      .on('error', err => {
        reject(err);
      });
  });
}

module.exports.initialize = initialize;

function close() {
  return new Promise((resolve, reject) => {
    httpServer.close((err) => {
      if (err) {
        reject(err);
        return;
      }

      resolve();
    });
  });
}

module.exports.close = close;

const iso8601RegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;

function reviveJson(key, value) {
  // revive ISO 8601 date strings to instances of Date
  if (typeof value === 'string' && iso8601RegExp.test(value)) {
    return new Date(value);
  } else {
    return value;
  }
}
