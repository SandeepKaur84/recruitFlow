import User from "../models/User.model.js";
import Company from "../models/Company.model.js";
import RecruitmentRequest from "../models/RecruitmentRequest.model.js";
import HiringHistory from "../models/HiringHistory.model.js";
import EmploymentHistory from "../models/EmploymentHistory.model.js";
import JobApplication from "../models/JobApplication.model.js";

export const getAdminDashboard = async (req, res) => {
  const [
    totalCandidates,
    totalRecruiters,
    totalAdmins,
    totalCompanies,
    activeCompanies,
    inactiveCompanies,
    activeUsers,
    inactiveUsers,
    totalRequests,
    pendingRequests,
    acceptedRequests,
    rejectedRequests,
    totalHirings,
    totalApplications,
    pendingApplications,
    acceptedApplications,
    rejectedApplications,
    currentlyHiredCandidates,
    recentHirings,
    recentApplications,
    topCompaniesByHiring,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "recruiter" }),
    User.countDocuments({ role: "admin" }),
    Company.countDocuments(),
    Company.countDocuments({ isActive: true }),
    Company.countDocuments({ isActive: false }),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: false }),
    RecruitmentRequest.countDocuments(),
    RecruitmentRequest.countDocuments({ status: "pending" }),
    RecruitmentRequest.countDocuments({ status: "accepted" }),
    RecruitmentRequest.countDocuments({ status: "rejected" }),
    HiringHistory.countDocuments(),
    JobApplication.countDocuments(),
    JobApplication.countDocuments({ status: "pending" }),
    JobApplication.countDocuments({ status: "accepted" }),
    JobApplication.countDocuments({ status: "rejected" }),
    User.countDocuments({ role: "user", isCurrentlyHired: true }),
    HiringHistory.find()
      .populate("candidate", "name email")
      .populate("recruiter", "name email")
      .populate("company", "name")
      .sort({ hiredAt: -1 })
      .limit(5)
      .lean(),
    JobApplication.find()
      .populate("applicant", "name email")
      .populate("company", "name")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    HiringHistory.aggregate([
      {
        $group: {
          _id: "$company",
          hires: { $sum: 1 },
        },
      },
      { $sort: { hires: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "company",
        },
      },
      {
        $project: {
          _id: 0,
          companyId: "$_id",
          hires: 1,
          companyName: {
            $ifNull: [{ $arrayElemAt: ["$company.name", 0] }, "Unknown Company"],
          },
        },
      },
    ]),
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalCandidates,
      totalRecruiters,
      totalAdmins,
      totalCompanies,
      activeCompanies,
      inactiveCompanies,
      activeUsers,
      inactiveUsers,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      totalHirings,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      currentlyHiredCandidates,
    },
    insights: {
      requestAcceptanceRate: totalRequests
        ? Number(((acceptedRequests / totalRequests) * 100).toFixed(1))
        : 0,
      applicationAcceptanceRate: totalApplications
        ? Number(((acceptedApplications / totalApplications) * 100).toFixed(1))
        : 0,
      hiringRateFromRequests: totalRequests
        ? Number(((totalHirings / totalRequests) * 100).toFixed(1))
        : 0,
    },
    recentHirings,
    recentApplications,
    topCompaniesByHiring,
  });
};

export const getRecruiterDashboard = async (req, res) => {
  const recruiterId = req.user.id;

  const recruiter = await User.findById(recruiterId).populate("company", "name isActive").lean();

  if (!recruiter) {
    return res.status(404).json({
      success: false,
      message: "Recruiter not found.",
    });
  }

  const [
    totalSentRequests,
    pendingRequests,
    acceptedRequests,
    rejectedRequests,
    totalHirings,
    recentRequests,
    recentHirings,
    hiredCandidates,
  ] = await Promise.all([
    RecruitmentRequest.countDocuments({ recruiter: recruiterId }),
    RecruitmentRequest.countDocuments({ recruiter: recruiterId, status: "pending" }),
    RecruitmentRequest.countDocuments({ recruiter: recruiterId, status: "accepted" }),
    RecruitmentRequest.countDocuments({ recruiter: recruiterId, status: "rejected" }),
    HiringHistory.countDocuments({ recruiter: recruiterId }),
    RecruitmentRequest.find({ recruiter: recruiterId })
      .populate("candidate", "name email skills isCurrentlyHired currentJobTitle")
      .populate("company", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    HiringHistory.find({ recruiter: recruiterId })
      .populate("candidate", "name email")
      .populate("company", "name")
      .sort({ hiredAt: -1 })
      .limit(5)
      .lean(),
    HiringHistory.aggregate([
      { $match: { recruiter: recruiter._id } },
      {
        $group: {
          _id: "$candidate",
          totalHires: { $sum: 1 },
          latestHiredAt: { $max: "$hiredAt" },
        },
      },
      { $sort: { latestHiredAt: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "candidate",
        },
      },
      {
        $project: {
          _id: 0,
          candidateId: "$_id",
          totalHires: 1,
          latestHiredAt: 1,
          name: { $ifNull: [{ $arrayElemAt: ["$candidate.name", 0] }, "Unknown Candidate"] },
          email: { $ifNull: [{ $arrayElemAt: ["$candidate.email", 0] }, ""] },
        },
      },
    ]),
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalSentRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      totalHirings,
      companyName: recruiter.company?.name || null,
      companyActive: recruiter.company?.isActive ?? null,
    },
    insights: {
      acceptanceRate: totalSentRequests
        ? Number(((acceptedRequests / totalSentRequests) * 100).toFixed(1))
        : 0,
      rejectionRate: totalSentRequests
        ? Number(((rejectedRequests / totalSentRequests) * 100).toFixed(1))
        : 0,
      conversionToHiringRate: totalSentRequests
        ? Number(((totalHirings / totalSentRequests) * 100).toFixed(1))
        : 0,
    },
    recentRequests,
    recentHirings,
    hiredCandidates,
  });
};

export const getUserDashboard = async (req, res) => {
  const userId = req.user.id;

  const user = await User.findById(userId)
    .populate("currentCompany", "name isActive")
    .lean();

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const [
    totalReceivedRequests,
    pendingRequests,
    acceptedRequests,
    rejectedRequests,
    totalApplications,
    pendingApplications,
    acceptedApplications,
    rejectedApplications,
    totalHiringHistory,
    totalEmploymentHistory,
    latestHiring,
    recentRequests,
    recentApplications,
    recentEmploymentHistory,
  ] = await Promise.all([
    RecruitmentRequest.countDocuments({ candidate: userId }),
    RecruitmentRequest.countDocuments({ candidate: userId, status: "pending" }),
    RecruitmentRequest.countDocuments({ candidate: userId, status: "accepted" }),
    RecruitmentRequest.countDocuments({ candidate: userId, status: "rejected" }),
    JobApplication.countDocuments({ applicant: userId }),
    JobApplication.countDocuments({ applicant: userId, status: "pending" }),
    JobApplication.countDocuments({ applicant: userId, status: "accepted" }),
    JobApplication.countDocuments({ applicant: userId, status: "rejected" }),
    HiringHistory.countDocuments({ candidate: userId }),
    EmploymentHistory.countDocuments({ candidate: userId }),
    HiringHistory.findOne({ candidate: userId })
      .populate("company", "name")
      .populate("recruiter", "name email")
      .sort({ hiredAt: -1 })
      .lean(),
    RecruitmentRequest.find({ candidate: userId })
      .populate("recruiter", "name email company")
      .populate("company", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    JobApplication.find({ applicant: userId })
      .populate("company", "name")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    EmploymentHistory.find({ candidate: userId })
      .populate("company", "name")
      .populate("performedBy", "name email")
      .sort({ date: -1 })
      .limit(5)
      .lean(),
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      totalReceivedRequests,
      pendingRequests,
      acceptedRequests,
      rejectedRequests,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications,
      totalHiringHistory,
      totalEmploymentHistory,
      isCurrentlyHired: user.isCurrentlyHired,
      currentCompany: user.currentCompany,
      currentJobTitle: user.currentJobTitle,
      hiredAt: user.hiredAt,
      skillsCount: user.skills?.length || 0,
    },
    insights: {
      requestAcceptanceRate: totalReceivedRequests
        ? Number(((acceptedRequests / totalReceivedRequests) * 100).toFixed(1))
        : 0,
      applicationAcceptanceRate: totalApplications
        ? Number(((acceptedApplications / totalApplications) * 100).toFixed(1))
        : 0,
    },
    latestHiring,
    recentRequests,
    recentApplications,
    recentEmploymentHistory,
  });
};