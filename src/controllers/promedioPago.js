const promedio = require('../db_apis/promedioPago');
var jwt = require('jsonwebtoken');

function get(req, res, next) {
    try {
      const context = {};
      context.nit = req.params.nit;
      token = req.headers.token;
      

      if(!token){
        res.status(401).send({
          error: "Es necesario el token de autenticación"
        })
        return
      }

      token = token.replace('Bearer ', '');


      jwt.verify(token, 'Secret Password', async function(err) {
        if (err) {
          res.status(401).send({
            error: 'Token inválido'
          })
        } else {
            const response = {};
            const rows = await promedio.find(context);
            if(req.params.nit){
              if (rows.length > 0) {
                const size = rows.length;
                let sum = 0;
                let max = 0
                let min = 99999999999999999;
                rows.forEach(dias => {
                  sum = sum + parseInt( dias.DIAS );
                  if( max < parseInt( dias.DIAS ) ){
                      max = parseInt( dias.DIAS )
                  }
                  if( min > parseInt( dias.DIAS ) ){
                      min = parseInt( dias.DIAS )
                  }
                  console.log(sum);
                });
                const promedio = sum/size;
                response.promedio = promedio;
                response.max = max;
                response.min = min;
                console.log(size);
                console.log(max);
                console.log(min);
                res.status(200).json(response);
                } else {
                  res.status(204).send({
                      message: "no se encontraron datos"
                  });
                }
            }
            else if(!(context.idpedido && context.tipodoc && context.nit)) {
                res.status(401).send({
                error: "Es necesario nit ó el prefijo y numero del pedido"
                });
            }
            }       
        });     
  } catch (err) {
      next(err);
  }
}
  
module.exports.get = get;

