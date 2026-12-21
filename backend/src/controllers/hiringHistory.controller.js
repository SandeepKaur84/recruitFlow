import HiringHistory from "../models/HiringHistory.model.js";

const historyPopulate = [
  { path: "candidate", select: "name email" },
  { path: "recruiter", select: "name email" },
  { path: "company", select: "name" },
  { path: "recruitmentRequest", select: "jobTitle status createdAt respondedAt" },
];

export const getMyHiringHistory = async (req, res) => {
  let filter = {};

  if (req.user.role === "user") {
    filter = { candidate: req.user.id };
  } else if (req.user.role === "recruiter") {
    filter = { recruiter: req.user.id };
  } else if (req.user.role === "admin") {
    filter = {};
  }

  const history = await HiringHistory.find(filter)
    .populate(historyPopulate)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: history.length,
    history,
  });
};

export const getAllHiringHistory = async (req, res) => {
  const history = await HiringHistory.find()
    .populate(historyPopulate)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: history.length,
    history,
  });
};