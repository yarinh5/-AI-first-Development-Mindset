import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { apiRouter } from "./routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api", apiRouter);

const port = process.env.PORT ? Number(process.env.PORT) : 5050;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`AI Dev Assistant API listening on http://localhost:${port}`);
});


