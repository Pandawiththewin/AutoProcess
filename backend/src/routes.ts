import { Router } from "express";
import { runAutoBuyer } from "./agent";
import { AgentInput } from "./types";

const router = Router();

router.post("/agent/autobuy", async (req, res) => {
  try {
    const { query, minRating, maxBudget } = req.body as Partial<AgentInput>;

    if (!query || typeof query !== "string") {
      return res.status(400).json({ success: false, error: "Missing or invalid 'query' (string)." });
    }
    const ratingNum = typeof minRating === "number" ? minRating : parseFloat(String(minRating));
    if (isNaN(ratingNum) || ratingNum < 0 || ratingNum > 5) {
      return res.status(400).json({ success: false, error: "Missing or invalid 'minRating' (0-5)." });
    }

    let budgetNum: number | undefined = undefined;
    if (maxBudget !== undefined) {
      const b = typeof maxBudget === "number" ? maxBudget : parseFloat(String(maxBudget));
      if (isNaN(b) || b <= 0) {
        return res.status(400).json({ success: false, error: "If provided, 'maxBudget' must be a positive number." });
      }
      budgetNum = b;
    }

    const result = await runAutoBuyer({
      query,
      minRating: ratingNum,
      maxBudget: budgetNum
    });

    return res.json(result);
  } catch (err: any) {
    console.error("Error in /api/agent/autobuy:", err);
    return res.status(500).json({ success: false, error: "Internal server error." });
  }
});

export default router;
