const express = require('express');
const router = express.Router();
const { body,validationResult } = require('express-validator');
const userModel =  require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');



router.get("/register",(req,res)=>{
    res.render("register");
})
router.post("/register",
    body('username').trim().isLength({ min: 5 }).withMessage('Username must be at least 5 characters long'), //validators
    body('email').trim().isEmail().withMessage('Please enter a valid email address'), //midddleware
    body('password').trim().isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'), //midddleware
    
    async (req,res)=>{
    const errors = validationResult(req);    
    if(!errors.isEmpty()){
        return res.status(400).json({ errors: errors.array() , message: 'Invalid input data' });    
    }
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10); //hashing password
    const newUser = await userModel.create({
        username, 
        email,
        password: hashedPassword});
    res.json({ message: "User registered successfully", user: newUser });
});



router.get("/login",(req,res)=>{  
    res.render("login");
});
router.post("/login",
    body('username').trim().isLength({ min: 5 }).withMessage('Username must be at least 5 characters long'), //validators
    body('password').trim().isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'), //midddleware
    async (req,res)=>{  
    const errors = validationResult(req);    
    if(!errors.isEmpty()){
        return res.status(400).json({ errors: errors.array() , message: 'Invalid input data' });    
    }
    // else case
    const { username, password } = req.body;
    const user = await userModel.findOne({ username });
    if(!user){
        return  res.status(400).json({ message: "Invalid username " }); 
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch){
        return  res.status(400).json({ message: "Invalid username or password" }); 
    }
    // once passwords are matched now we need tokens
    //JWT tokens can be implemented here
    const token = jwt.sign({
        userId: user._id,
        email: user.email,
        username: user.username,
    },
    process.env.JWT_SECRET);
    res.cookie('token',token);
    res.json({ message: "Login successful", token  });
});

module.exports = router;