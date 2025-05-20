const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const port = process.env.PORT || 5000;

// Middleware__
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  const result = "Bites server is running";
  res.send(result);
});

app.listen(port, () => {
  console.log(`Bites server is running in ${port} port`);
});