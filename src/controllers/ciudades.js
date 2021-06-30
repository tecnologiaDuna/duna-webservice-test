const ciudades = require('../db_apis/ciudades');

async function get(req, res, next) {
    try {
      const context = {};
  
      context.ci_ciudad = req.params.ci_ciudad;
      context.ci_cod_ciudad = parseInt(req.params.ci_cod_ciudad, 10);
      context.ci_dept = req.params.ci_dept;
  
      const rows = await ciudades.find(context);
  
      if (req.params.ci_cod_ciudad) {
        if (rows.length >= 0) {
          res.status(200).json(rows);
        } else {
          res.status(404).end();
        }
      } else {
        res.status(200).json(rows);
      }


      if (req.params.ci_dept) {
        if (rows.length > 0) {
          res.status(200).json(rows);
        } else {
          res.status(404).end();
        }
      } else {
        res.status(200).json(rows);
      }


      if (req.params.ci_ciudad) {
        if (rows.length > 0) {
          res.status(200).json(rows);
        } else {
          res.status(404).end();
        }
      } else {
        res.status(200).json(rows);
      }


     
    } catch (err) {
      next(err);
    }
  }
  
  module.exports.get = get;