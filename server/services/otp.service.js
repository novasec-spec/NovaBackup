import { redis } from "../config/redis.js";

export const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const saveOtp = async (email, otp) => {
  await redis.setEx(`otp:${email}`, 180, otp); // 3 minutes expiry
};

export const getOtp = async (email) => {
  return await redis.get(`otp:${email}`);
};


export const deleteOtp = async (email) => {
  await redis.del(`otp:${email}`);
};
