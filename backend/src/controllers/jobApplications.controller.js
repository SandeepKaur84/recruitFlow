import JobApplication from "../models/JobApplication.model.js";
import Company from "../models/Company.model.js";
import User from "../models/User.model.js";
import HiringHistory from "../models/HiringHistory.model.js";
import RecruitmentRequest from "../models/RecruitmentRequest.model.js";

const applicationPopulate = [
    {
        path: "applicant",
        select:
            "name email role skills isCurrentlyHired currentCompany currentJobTitle hiredAt",
        populate: {
            path: "currentCompany",
            select: "name",
        },
    },
    { path: "company", select: "name isActive" },
    { path: "reviewedBy", select: "name email role" },
];

export const createJobApplication = async (req, res) => {
    const applicantId = req.user.id;
    const { companyId, jobTitle, skills, coverLetter } = req.body;

    if (!companyId || !jobTitle?.trim()) {
        return res.status(400).json({
            success: false,
            message: "companyId and jobTitle are required.",
        });
    }

    const applicant = await User.findById(applicantId);
    if (!applicant || applicant.role !== "user") {
        return res.status(403).json({
            success: false,
            message: "Only users can apply for jobs.",
        });
    }

    if (applicant.isCurrentlyHired) {
        return res.status(400).json({
            success: false,
            message: "You are currently employed. You must leave your current position before applying elsewhere.",
        });
    }

    const company = await Company.findById(companyId);
    if (!company) {
        return res.status(404).json({
            success: false,
            message: "Company not found.",
        });
    }

    if (!company.isActive) {
        return res.status(400).json({
            success: false,
            message: "You can only apply to active companies.",
        });
    }

    const existingPendingApplication = await JobApplication.findOne({
        applicant: applicantId,
        company: companyId,
        jobTitle: jobTitle.trim(),
        status: "pending",
    });

    if (existingPendingApplication) {
        return res.status(409).json({
            success: false,
            message: "You already have a pending application for this company and job title.",
        });
    }

    const application = await JobApplication.create({
        applicant: applicantId,
        company: companyId,
        jobTitle: jobTitle.trim(),
        skills: Array.isArray(skills)
            ? skills.map((item) => String(item).trim()).filter(Boolean)
            : [],
        coverLetter: coverLetter?.trim() || "",
    });

    const populatedApplication = await JobApplication.findById(application._id).populate(
        applicationPopulate
    );

    return res.status(201).json({
        success: true,
        message: "Job application submitted successfully.",
        application: populatedApplication,
    });
};

export const getMyJobApplications = async (req, res) => {
    const applications = await JobApplication.find({ applicant: req.user.id })
        .populate(applicationPopulate)
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: applications.length,
        applications,
    });
};

export const getAllJobApplications = async (req, res) => {
    const { status, companyId } = req.query;

    const filter = {};

    if (status) {
        filter.status = status;
    }

    if (companyId) {
        filter.company = companyId;
    }

    if (req.user.role === "recruiter") {
        const recruiter = await User.findById(req.user.id).select("company");
        if (!recruiter?.company) {
            return res.status(400).json({
                success: false,
                message: "Recruiter is not linked with any company.",
            });
        }

        filter.company = recruiter.company;
    }

    const applications = await JobApplication.find(filter)
        .populate(applicationPopulate)
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        count: applications.length,
        applications,
    });
};

export const getJobApplicationById = async (req, res) => {
    const application = await JobApplication.findById(req.params.id).populate(
        applicationPopulate
    );

    if (!application) {
        return res.status(404).json({
            success: false,
            message: "Job application not found.",
        });
    }

    if (req.user.role === "user" && String(application.applicant._id) !== String(req.user.id)) {
        return res.status(403).json({
            success: false,
            message: "Unauthorized to view this application.",
        });
    }

    if (req.user.role === "recruiter") {
        const recruiter = await User.findById(req.user.id).select("company");
        if (!recruiter?.company || String(application.company._id) !== String(recruiter.company)) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to view this application.",
            });
        }
    }

    return res.status(200).json({
        success: true,
        application,
    });
};

export const reviewJobApplication = async (req, res) => {
    const { status, adminRemark } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Status must be either accepted or rejected.",
        });
    }

    const application = await JobApplication.findById(req.params.id);

    if (!application) {
        return res.status(404).json({
            success: false,
            message: "Job application not found.",
        });
    }

    if (application.status !== "pending") {
        return res.status(400).json({
            success: false,
            message: "This application has already been reviewed.",
        });
    }

    if (req.user.role === "recruiter") {
        const recruiter = await User.findById(req.user.id).select("company");
        if (!recruiter?.company || String(recruiter.company) !== String(application.company)) {
            return res.status(403).json({
                success: false,
                message: "You can review applications only for your company.",
            });
        }
    }

    if (status === "accepted") {
        const candidate = await User.findById(application.applicant);

        // Guard BEFORE saving — prevents status being written as "accepted" if hire fails
        if (candidate?.isCurrentlyHired) {
            const isSameCompany = String(candidate.currentCompany) === String(application.company);
            return res.status(409).json({
                success: false,
                message: isSameCompany
                    ? "This candidate is already employed at this company."
                    : "This candidate is currently employed at another company. They must leave their current position before being hired here.",
            });
        }

        application.status = status;
        application.adminRemark = adminRemark?.trim() || "";
        application.reviewedBy = req.user.id;
        application.reviewedAt = new Date();
        await application.save();

        if (candidate) {
            candidate.isCurrentlyHired = true;
            candidate.currentCompany = application.company;
            candidate.currentJobTitle = application.jobTitle;
            candidate.hiredAt = new Date();
            await candidate.save();

            // Auto-reject all other pending requests and job applications for this candidate
            await RecruitmentRequest.updateMany(
                { candidate: application.applicant, status: "pending" },
                { status: "rejected", respondedAt: new Date() }
            );
            await JobApplication.updateMany(
                { applicant: application.applicant, status: "pending", _id: { $ne: application._id } },
                { status: "rejected", reviewedAt: new Date() }
            );
        }

        await HiringHistory.create({
            candidate: application.applicant,
            recruiter: req.user.role === "recruiter" ? req.user.id : null,
            company: application.company,
            jobTitle: application.jobTitle,
            hiredAt: new Date(),
        });

    } else {
        // rejection path — safe to save directly
        application.status = status;
        application.adminRemark = adminRemark?.trim() || "";
        application.reviewedBy = req.user.id;
        application.reviewedAt = new Date();
        await application.save();
    }

    const populatedApplication = await JobApplication.findById(application._id).populate(
        applicationPopulate
    );

    return res.status(200).json({
        success: true,
        message: `Application ${status} successfully.`,
        application: populatedApplication,
    });
};