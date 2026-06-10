import axios from "axios";

const API = "http://localhost:5000/api/otp";

export const verifyOtp = async (email, otp) => {
  const response = await axios.post(`${API}/verify`, {
    email,
    otp,
  });

  return response.data;
};

export const resendOtp = async (email) => {
  const response = await axios.post(`${API}/send`, {
    email,
  });

  return response.data;
};
