import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { config } from "dotenv";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

config();

import connectDb from "./db/config.js";

import authRoutes from "./routes/auth.routes.js";
import usersRoutes from "./routes/users.routes.js";
import companiesRoutes from "./routes/companies.routes.js";
import recruitmentRequestsRoutes from "./routes/recruitmentRequests.routes.js";
import hiringHistoryRoutes from "./routes/hiringHistory.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import jobApplicationRoutes from "./routes/jobApplications.routes.js";
import employmentRouter from "./routes/employment.routes.js";

const app = express();
const PORT = process.env.PORT || 8000;

// The built React app (frontend/dist). When it exists, this server also serves
// the website, so the site and the API share one address (no CORS, first-party cookies).
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.resolve(__dirname, "../../frontend/dist");
const SERVE_CLIENT = fs.existsSync(path.join(CLIENT_DIST, "index.html"));

app.set("trust proxy", 1);

// CLIENT_URL may be a comma-separated list of allowed frontend origins
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

const getClientKey = (req) =>
  ipKeyGenerator(req.ip || req.socket?.remoteAddress || "0.0.0.0");

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientKey,
  skip: (req) => req.method === "OPTIONS" || req.path === "/" || req.path === "/health" || req.path === "/api/v1",
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = req.body?.email?.toLowerCase?.()?.trim();
    return email ? `${email}:${getClientKey(req)}` : getClientKey(req);
  },
  skipSuccessfulRequests: true,
  // Only count real credential attempts (login/register/logout). Session checks
  // like GET /auth/verify return 401 for every logged-out visitor and must not
  // lock people out of signing in.
  skip: (req) => req.method === "GET" || req.method === "OPTIONS",
  message: {
    success: false,
    message: "Too many auth requests, please try again later.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = req.body?.email?.toLowerCase?.()?.trim();
    return email ? `login:${email}:${getClientKey(req)}` : `login:${getClientKey(req)}`;
  },
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts, please try again later.",
  },
});

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

if (!SERVE_CLIENT) {
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      status: "OK",
      message: "Recruitment server is running.",
    });
  });
}

app.get("/api/v1", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API working",
  });
});

app.use("/api", apiLimiter);
app.use("/api/v1/auth", authLimiter);
app.use("/api/v1/auth/login", loginLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", usersRoutes);
app.use("/api/v1/companies", companiesRoutes);
app.use("/api/v1/requests", recruitmentRequestsRoutes);
app.use("/api/v1/hiring-history", hiringHistoryRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/job-applications", jobApplicationRoutes);
app.use("/api/v1/employment", employmentRouter);

// Unknown API routes → JSON 404
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

if (SERVE_CLIENT) {
  // Hashed build assets can be cached for a long time; index.html must not be.
  app.use(
    express.static(CLIENT_DIST, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    })
  );
  // Any other GET is a page in the React app (e.g. /dashboard) → send index.html
  app.get(/.*/, (req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(CLIENT_DIST, "index.html"));
  });
}

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const startServer = async () => {
  try {
    await connectDb();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      if (SERVE_CLIENT) console.log("Serving website from frontend/dist");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();