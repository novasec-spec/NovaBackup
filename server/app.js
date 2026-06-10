import express from "express";
import cors from "cors";
import helmet from "helmet";
import otpRoutes from "./routes/otp.routes.js";

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/api/otp", otpRoutes);

export default app;
