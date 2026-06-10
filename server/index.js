const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const path = require("path");

const app = express();

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));

const HOSTED_SITES = path.join(__dirname, "../hosted-sites");

app.use(express.static(HOSTED_SITES));

app.get("/", (req, res) => {
  res.send("Kenya Cloud Hosting Server Running");
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
