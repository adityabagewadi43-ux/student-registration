
const express = require("express");
const path = require("path");

module.exports = function createApp(students) {
  const app = express();

  app.use(express.json({ limit: "10kb" }));
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/api/students", async (req, res) => {
    try {
      const result = await students
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: 1 })
        .toArray();

      res.json(result);
    } catch {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/students", async (req, res) => {
    const clean = v => typeof v === "string" ? v.trim() : "";

    const name = clean(req.body?.name).slice(0, 80);
    const usn = clean(req.body?.usn).toUpperCase();
    const email = clean(req.body?.email).toLowerCase().slice(0, 120);

    if (
      !name ||
      !/^[A-Z0-9]{3,20}$/.test(usn) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({ error: "Invalid details" });
    }

    try {
      await students.insertOne({
        name,
        usn,
        email,
        createdAt: new Date()
      });

      res.status(201).json({ ok: true });
    } catch (e) {
      res.status(e.code === 11000 ? 409 : 500)
        .json({ error: "Could not save" });
    }
  });

  return app;
};
