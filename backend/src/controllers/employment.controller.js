import User from "../models/User.model.js";
import EmploymentHistory from "../models/EmploymentHistory.model.js";

const historyPopulate = [
  { path: "candidate", select: "name email" },
  { path: "company", select: "name" },
  { path: "performedBy", select: "name email role" },
];

export const resignFromCompany = async (req, res) => {
  const { reason } = req.body;
  const userId = req.user.id;

  const user = await User.findById(userId);

  if (!user || user.role !== "user") {
    return res.status(403).json({ success: false, message: "Only users can resign." });
  }

  if (!user.isCurrentlyHired) {
    return res.status(400).json({ success: false, message: "You are not currently employed." });
  }

  const prevCompany = user.currentCompany;
  const prevJobTitle = user.currentJobTitle;

  user.isCurrentlyHired = false;
  user.currentCompany = null;
  user.currentJobTitle = "";
  user.hiredAt = null;
  await user.save();

  await EmploymentHistory.create({
    candidate: userId,
    company: prevCompany,
    jobTitle: prevJobTitle,
    type: "resigned",
    performedBy: userId,
    reason: reason?.trim() || "",
    date: new Date(),
  });

  return res.status(200).json({
    success: true,
    message: "You have successfully resigned.",
  });
};

export const fireEmployee = async (req, res) => {
  const { candidateId, reason } = req.body;

  if (!candidateId) {
    return res.status(400).json({ success: false, message: "candidateId is required." });
  }

  const candidate = await User.findById(candidateId);

  if (!candidate || candidate.role !== "user") {
    return res.status(404).json({ success: false, message: "Candidate not found." });
  }

  if (!candidate.isCurrentlyHired) {
    return res.status(400).json({ success: false, message: "This person is not currently employed." });
  }

  if (req.user.role === "recruiter") {
    const recruiter = await User.findById(req.user.id).select("company");
    if (
      !recruiter?.company ||
      String(recruiter.company) !== String(candidate.currentCompany)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only fire employees from your own company.",
      });
    }
  }

  const prevCompany = candidate.currentCompany;
  const prevJobTitle = candidate.currentJobTitle;

  candidate.isCurrentlyHired = false;
  candidate.currentCompany = null;
  candidate.currentJobTitle = "";
  candidate.hiredAt = null;
  await candidate.save();

  await EmploymentHistory.create({
    candidate: candidateId,
    company: prevCompany,
    jobTitle: prevJobTitle,
    type: "fired",
    performedBy: req.user.id,
    reason: reason?.trim() || "",
    date: new Date(),
  });

  return res.status(200).json({
    success: true,
    message: `${candidate.name} has been removed from the company.`,
  });
};

export const getEmploymentHistory = async (req, res) => {
  const { type } = req.query;
  const filter = {};

  if (type && ["resigned", "fired"].includes(type)) {
    filter.type = type;
  }

  if (req.user.role === "user") {
    filter.candidate = req.user.id;
  } else if (req.user.role === "recruiter") {
    const recruiter = await User.findById(req.user.id).select("company");
    if (!recruiter?.company) {
      return res.status(400).json({
        success: false,
        message: "Recruiter is not linked to a company.",
      });
    }
    filter.company = recruiter.company;
  }
  // admin — no filter, sees everything

  const history = await EmploymentHistory.find(filter)
    .populate(historyPopulate)
    .sort({ date: -1 });

  return res.status(200).json({
    success: true,
    count: history.length,
    history,
  });
};