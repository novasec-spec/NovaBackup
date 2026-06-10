const crypto = require("crypto-js");

const generateFingerprint = (userAgent, ip, acceptLanguage) => {
  const fingerprintData = `${userAgent}|${ip}|${acceptLanguage}`;
  return crypto.SHA256(fingerprintData).toString();
};

const parseDeviceInfo = (userAgentString) => {
  const useragent = require("useragent");
  const agent = useragent.parse(userAgentString);

  return {
    device: agent.device.toString(),
    browser: `${agent.family} ${agent.major}`,
    os: `${agent.os.family} ${agent.os.major}`,
    isMobile: agent.device.family === "Mobile" || agent.os.family === "iOS"
  };
};

module.exports = { generateFingerprint, parseDeviceInfo };
