
const { MongoClient } = require("mongodb");
const createApp = require("./app");

(async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("Set the MONGODB_URI environment variable");
  }

  const client = await new MongoClient(process.env.MONGODB_URI).connect();

  const students = client.db("college").collection("students");

  await students.createIndex({ usn: 1 }, { unique: true });

  const port = process.env.PORT || 3000;

  createApp(students).listen(port, () => {
    console.log("Running on port " + port);
  });
})().catch(e => {
  console.error(e.message);
  process.exit(1);
});
