import express, { type NextFunction, type Request, type Response } from "express";

import cors from "cors";


const app = express();

app.use(cors({origin: "true"}));

app.use(express.json({limit: "10mb"}));


app.get("/health",(_req: Request, res: Response) => {

    res.json({status: "ok"});

});


app.listen(3000, () => {

    console.log("Server is running on port 3000");

});