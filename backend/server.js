// import express from "express"
// import morgan from "morgan";
import app from "./app.js";

// ----commented before--------
// import dotenv from "dotenv";
// dotenv.config();
//console.log("PORT:", process.env.PORT);
//-----------------------------------------

// import authRouter from "./routes/auth.js";
// import webhookRoutes from "./routes/webhookRoutes.js";
// import cors from "cors";

// const app=express();
// app.use(cors());

// app.use(express.json());
// app.use(morgan("tiny"));
// app.use(express.urlencoded({ extended: true }));

app.use("/auth",authRouter);
app.use("/webhook",webhookRoutes);


// app.get("/health",(req, res)=>{
//     res.status(200).json({
//         message:"WebhookHub backend is working!"
//     });
// });

// app.use((err,req,res,next)=>{
//     console.log(err);
    
//     res.status(err.statusCode|| 500).json({
//         message:err.message||"Internal Server Error",
//     });
// });

const PORT = process.env.PORT || 3000;

app.listen(PORT ,()=>{
    console.log(`Server running on port ${PORT}`);
})
