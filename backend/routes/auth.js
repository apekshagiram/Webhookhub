import { request, response, Router } from "express";
import db from "../utils/db.js";
import{body, validationResult} from "express-validator";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

const router= Router();

// ======Register============

router.post("/register",[
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  
] ,
async(request, response,next)=>{
    try{
        const{ name, email, password }= request.body;

        response.status(200).json({
            message:"RESGISTRED SUCESSFULLY",
        });
    }
    catch(err){
        next(err);
    }
});

// ===========login==============

router.post("/login", async(request,response,next)=>{
    try{
        const{email, password}=request.body;

    }
    catch(err){
        next(err);

    }
})

// ============logout===================

router.post("/logout", (request,response)=>{
    response.json({
        success:true,
        message:"Logout Sucessful ",
    });
});

export default router;