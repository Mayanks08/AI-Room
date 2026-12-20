import express, { type NextFunction, type Request, type Response } from "express";

import cors from "cors";
import { requireAuth } from "./middlware/auth.ts";
import { chatRouter } from "./routes/chat.ts";
import { flashcardsRouter } from "./routes/flashcards.ts";
import { summariesRouter } from "./routes/summaries.ts";
import { sourcesRouter } from "./routes/sources.ts";


const app = express();

app.use(cors({origin: "true"}));

app.use(express.json({limit: "10mb"}));


app.get("/health",(_req: Request, res: Response) => {

    res.json({status: "ok"});

});


app.use(requireAuth);
app.use("/sources", sourcesRouter);
app.use("/study-sets", summariesRouter);
app.use("/study-sets", flashcardsRouter);
app.use("/conversations", chatRouter);


app.listen(3000, () => {

    console.log("Server is running on port 3000");

});