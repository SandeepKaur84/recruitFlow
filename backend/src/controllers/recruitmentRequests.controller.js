import RecruitmentRequest from "../models/RecruitmentRequest.model.js";
import HiringHistory from "../models/HiringHistory.model.js";
import User from "../models/User.model.js";
import JobApplication from "../models/JobApplication.model.js";

const requestPopulate = [
  { path: "recruiter", select: "name email role" },
  { path: "candidate", select: "name email role skills isCurrentlyHired currentJobTitle" },
  { path: "company", select: "name" },
];

export const createRecruitmentRequest = async (req, res) => {
  const recruiterId = req.user.id;
  const { candidateId, jobTitle, requiredSkills, message } = req.body;

  if (!candidateId || !jobTitle?.trim()) {
    return res.status(400).json({
      success: false,
      message: "candidateId and jobTitle are required.",
    });
  }

  const recruiter = await User.findById(recruiterId).populate("company", "name");
  if (!recruiter || recruiter.role !== "recruiter") {
    return res.status(403).json({
      success: false,
      message: "Recruiter not found or unauthorized.",
    });
  }

  if (!recruiter.company) {
    return res.status(400).json({
      success: false,
      message: "Recruiter must be linked with a company.",
    });
  }

  const candidate = await User.findById(candidateId);
  if (!candidate || candidate.role !== "user") {
    return res.status(404).json({
      success: false,
      message: "Candidate not found.",
    });
  }

  if (candidate.isCurrentlyHired) {
    return res.status(400).json({
      success: false,
      message: "This candidate is currently employed and cannot receive recruitment requests.",
    });
  }

  const existingPendingRequest = await RecruitmentRequest.findOne({
    recruiter: recruiterId,
    candidate: candidateId,
    company: recruiter.company._id,
    jobTitle: jobTitle.trim(),
    status: "pending",
  });

  if (existingPendingRequest) {
    return res.status(409).json({
      success: false,
      message: "A pending request already exists for this candidate and job title.",
    });
  }

  const request = await RecruitmentRequest.create({
    recruiter: recruiterId,
    candidate: candidateId,
    company: recruiter.company._id,
    jobTitle: jobTitle.trim(),
    requiredSkills: Array.isArray(requiredSkills)
      ? requiredSkills.map((item) => String(item).trim()).filter(Boolean)
      : [],
    message: message?.trim() || "",
  });

  const populatedRequest = await RecruitmentRequest.findById(request._id).populate(requestPopulate);

  return res.status(201).json({
    success: true,
    message: "Recruitment request sent successfully.",
    request: populatedRequest,
  });
};

export const getMySentRequests = async (req, res) => {
  const requests = await RecruitmentRequest.find({ recruiter: req.user.id })
    .populate(requestPopulate)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: requests.length,
    requests,
  });
};

export const getMyReceivedRequests = async (req, res) => {
  const requests = await RecruitmentRequest.find({ candidate: req.user.id })
    .populate(requestPopulate)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: requests.length,
    requests,
  });
};

export const respondToRecruitmentRequest = async (req, res) => {
  const { status } = req.body;

  if (!["accepted", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be either accepted or rejected.",
    });
  }

  const request = await RecruitmentRequest.findById(req.params.id);

  if (!request) {
    return res.status(404).json({
      success: false,
      message: "Recruitment request not found.",
    });
  }

  if (String(request.candidate) !== String(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: "You can respond only to your own requests.",
    });
  }

  if (request.status !== "pending") {
    return res.status(400).json({
      success: false,
      message: "This request has already been responded to.",
    });
  }

  request.status = status;
  request.respondedAt = new Date();
  await request.save();

  if (status === "accepted") {
    const candidate = await User.findById(request.candidate);

    if (candidate?.isCurrentlyHired) {
      return res.status(409).json({
        success: false,
        message: "You are currently employed. You must resign before accepting another offer.",
      });
    }

    if (candidate) {
      candidate.isCurrentlyHired = true;
      candidate.currentCompany = request.company;
      candidate.currentJobTitle = request.jobTitle;
      candidate.hiredAt = new Date();
      await candidate.save();

      // Auto-reject all other pending requests and job applications for this candidate
      await RecruitmentRequest.updateMany(
        { candidate: request.candidate, status: "pending", _id: { $ne: request._id } },
        { status: "rejected", respondedAt: new Date() }
      );
      await JobApplication.updateMany(
        { applicant: request.candidate, status: "pending" },
        { status: "rejected", reviewedAt: new Date() }
      );
    }

    await HiringHistory.create({
      candidate: request.candidate,
      recruiter: request.recruiter,
      company: request.company,
      recruitmentRequest: request._id,
      jobTitle: request.jobTitle,
      hiredAt: new Date(),
    });
  }

  const populatedRequest = await RecruitmentRequest.findById(request._id).populate(requestPopulate);

  return res.status(200).json({
    success: true,
    message: `Request ${status} successfully.`,
    request: populatedRequest,
  });
};

export const getAllRequests = async (req, res) => {
  const { status } = req.query;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  const requests = await RecruitmentRequest.find(filter)
    .populate(requestPopulate)
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: requests.length,
    requests,
  });
};