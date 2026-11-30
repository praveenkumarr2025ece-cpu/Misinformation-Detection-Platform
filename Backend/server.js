const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Egrouter= require('./routes/Egrouter');
const todoRouter=require('./routes/todoRouter')
const app = express();
dotenv.config();

app.use(express.json());
app.use(Egrouter);
app.use('/todo',todoRouter);
connectDB();


app.listen(process.env.PORT, () => {
    console.log(`Server running on http://localhost:${process.env.PORT}`);
});
