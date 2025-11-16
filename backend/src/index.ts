import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", router);

const port = parseInt(process.env.PORT_BACKEND || "4000", 10);
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
