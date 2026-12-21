import Company from "../models/Company.model.js";
import User from "../models/User.model.js";

export const createCompany = async (req, res) => {
  const name = req.body.name?.trim();

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Company name is required.",
    });
  }

  const existingCompany = await Company.findOne({ name });
  if (existingCompany) {
    return res.status(409).json({
      success: false,
      message: "Company with this name already exists.",
    });
  }

  const company = await Company.create({ name });

  return res.status(201).json({
    success: true,
    message: "Company created successfully.",
    company,
  });
};

export const getCompanies = async (req, res) => {
  const { isActive } = req.query;

  const filter = {};

  if (req.user.role === "user") {
    filter.isActive = true;
  } else if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const companies = await Company.find(filter).sort({ createdAt: -1 });
  const companyIds = companies.map((c) => c._id);

  const recruiters = await User.find({
    role: "recruiter",
    company: { $in: companyIds },
    isActive: true,
  }).select("name email company");

  const recruiterMap = {};
  recruiters.forEach((r) => {
    const key = String(r.company);
    if (!recruiterMap[key]) recruiterMap[key] = [];
    recruiterMap[key].push({
      _id: r._id,
      name: r.name,
      email: r.email,
    });
  });

  const employeeMap = {};
  if (req.user.role !== "user") {
    const employees = await User.find({
      role: "user",
      isCurrentlyHired: true,
      currentCompany: { $in: companyIds },
      isActive: true,
    }).select("name email currentJobTitle currentCompany hiredAt");

    employees.forEach((e) => {
      const key = String(e.currentCompany);
      if (!employeeMap[key]) employeeMap[key] = [];
      employeeMap[key].push({
        _id: e._id,
        name: e.name,
        email: e.email,
        currentJobTitle: e.currentJobTitle,
        hiredAt: e.hiredAt,
      });
    });
  }

  const enrichedCompanies = companies.map((c) => ({
    ...c.toObject(),
    recruiters: recruiterMap[String(c._id)] || [],
    employees: employeeMap[String(c._id)] || [],
  }));

  return res.status(200).json({
    success: true,
    count: enrichedCompanies.length,
    companies: enrichedCompanies,
  });
};

export const getCompanyById = async (req, res) => {
  const company = await Company.findById(req.params.id);

  if (!company) {
    return res.status(404).json({
      success: false,
      message: "Company not found.",
    });
  }

  return res.status(200).json({
    success: true,
    company,
  });
};

export const updateCompany = async (req, res) => {
  const name = req.body.name?.trim();

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Company name is required.",
    });
  }

  const company = await Company.findById(req.params.id);
  if (!company) {
    return res.status(404).json({
      success: false,
      message: "Company not found.",
    });
  }

  const existingCompany = await Company.findOne({
    name,
    _id: { $ne: req.params.id },
  });

  if (existingCompany) {
    return res.status(409).json({
      success: false,
      message: "Another company with this name already exists.",
    });
  }

  company.name = name;
  await company.save();

  return res.status(200).json({
    success: true,
    message: "Company updated successfully.",
    company,
  });
};

export const updateCompanyStatus = async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isActive must be a boolean.",
    });
  }

  const company = await Company.findById(req.params.id);
  if (!company) {
    return res.status(404).json({
      success: false,
      message: "Company not found.",
    });
  }

  company.isActive = isActive;
  await company.save();

  return res.status(200).json({
    success: true,
    message: `Company ${
      isActive ? "activated" : "deactivated"
    } successfully.`,
    company,
  });
};