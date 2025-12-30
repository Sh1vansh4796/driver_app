const express = require('express');
const app = express();
const path = require('path');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
dotenv.config();

app.set('view engine','ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const port = 3000;
const connectDB = require('./config/db');
connectDB();

const userRouter = require('./routes/user.routes');
app.use('/user', userRouter); // new line to use user routes
const indexRouter = require('./routes/index.routes');
app.use('/', indexRouter);
app.listen(port, () => {
  console.log(`Example app listening at http://localhost:${port}`);
});