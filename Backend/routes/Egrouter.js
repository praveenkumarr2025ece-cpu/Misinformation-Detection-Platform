const express=require('express');

const Egrouter = express.Router();

const {getController,postController,putController,deleteController}= require('../controllers/Egcontroller')
Egrouter.get('/',getController);

Egrouter.post('/',postController);

Egrouter.put('/',putController);

Egrouter.delete('/',deleteController);

module.exports = Egrouter;