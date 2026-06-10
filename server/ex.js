const express = require("express");
const UAParser = require("ua-parser-js");

const app = express();

app.get("/", (req, res) => {

  // Parse user agent
  const parser = new UAParser(req.headers["user-agent"]);

  const result = parser.getResult();

  // Get IP
  const ip =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress;

const geoip = require("geoip-lite");

const geo = geoip.lookup(ip);

console.log(geo);

  const deviceInfo = {
    browser: result.browser.name,
    browserVersion: result.browser.version,

    os: result.os.name,
    osVersion: result.os.version,

    device: result.device.model || "Desktop",
    vendor: result.device.vendor || "Unknown",

    cpu: result.cpu.architecture,

    ip: ip
  };

  console.log(deviceInfo);

  res.json(deviceInfo);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
