const mongoose = require('mongoose');

const todoSchema =new mongoose.Schema({
    //task : String simply for the below alternative
    task:{
        type:String,
        required:true
    },

    completed:{
        type:Boolean,
        default:false
    }
})

module.exports=mongoose.model('Todo',todoSchema)