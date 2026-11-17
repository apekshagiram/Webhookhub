import express from "express"
import morgan from "morgan";
import dotenv from "dotenv";
dotenv.config();
//console.log("PORT:", process.env.PORT);
import db from "./db.js"

const app=express();

app.use(express.json());
app.use(morgan("tiny"));
app.use(express.urlencoded({ extended: true }));

app.get("/health",(req, res)=>{
    res.status(200).json({
        message:"WebhookHub backend is working!"
    });
});


app.listen(3000 ,()=>{
    console.log("Sever running on http://localhost:3000");
})
