
import express from "express";
import cors from "cors";
import morgan from "morgan";

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("tiny"));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
    res.status(200).json({
        message: "WebhookHub backend is working!"
    });
});


app.use((err,req,res,next)=>{
    console.log(err);
    
    res.status(err.statusCode|| 500).json({
        message:err.message||"Internal Server Error",
    });
});

export default app;
