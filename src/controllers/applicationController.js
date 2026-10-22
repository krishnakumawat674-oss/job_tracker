const applicationModel = require("../models/applicationModel.js");

const createApplication = async (req, res, next) => {
  try {
    const data = req.body;
    const userId = req.user.userId;

    const checkApplication = await applicationModel.findOne({
      user: userId,
      company: data.company,
      jobRole: data.jobRole,
      jobUrl: data.jobUrl,
    });

    if (checkApplication) {
      return res.status(409).json({
        message: "You have already added this application.",
        success: false,
      });
    }

    const application = await applicationModel.create({
      company: data.company,
      location: data.location,
      jobRole: data.jobRole,
      experience: data.experience,
      skills: data.skills,
      degree: data.degree,
      status: data.status,
      applicationDate: data.applicationDate || undefined,
      jobUrl: data.jobUrl,
      notes: data.notes,
      user: userId,
    });

    return res.status(201).json({
      message: "Application created successfully.",
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

const getApplications = async (req, res, next) => {
  try {
    console.time("getApplications total");
    const userId = req.user.userId;
    const searchValue = req.query.search;
    const sort = req.query.sort;
    const status = req.query.status;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 5);

    const allowedQueryParams = ["search", "sort", "status", "page", "limit"];

    const queryParams = Object.keys(req.query);

    const invalidParams = queryParams.filter(
      (param) => !allowedQueryParams.includes(param),
    );

    if (invalidParams.length > 0) {
      return res.status(400).json({
        message: `Invalid query parameter: ${invalidParams.join(", ")}`,
        success: false,
      });
    }

    const allowedStatuses = ["Applied", "Interview", "Rejected", "Offer"];
    const allowedSort = ["newest", "oldest", "company"];

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        message: "page must be a positive Integer",
        success: false,
      });
    }

    if (!Number.isInteger(limit) || limit < 1) {
      return res.status(400).json({
        message: "limit must be a positive Integer",
        success: false,
      });
    }

    if (limit > 50) {
      return res.status(400).json({
        message: "Limit cannot be greater than 50",
        success: false,
      });
    }

    const skip = (page - 1) * limit;

    const query = { user: userId };

    if (searchValue?.trim()) {
      const escapedSearch = searchValue
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.$or = [
        { company: { $regex: escapedSearch, $options: "i" } },
        { jobRole: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid Status",
        success: false,
      });
    }

    if (status) {
      query.status = status;
    }

    if (sort && !allowedSort.includes(sort)) {
      return res.status(400).json({
        message: "Invalid sort",
        success: false,
      });
    }

    const sortQuery =
      sort === "company"
        ? { company: 1 }
        : { applicationDate: sort === "oldest" ? 1 : -1 };

   
const applicationsQuery = applicationModel
  .find(query)
  .sort(sortQuery)
  .skip(skip)
  .limit(limit);

if (sort === "company") {
  applicationsQuery.collation({
    locale: "en",
    strength: 2,
  });
}

const application = await applicationsQuery;


    const totalApplications = await applicationModel.countDocuments(query);
    const appliedCount = await applicationModel.countDocuments({
      user: userId,
      status: "Applied",
    });

    const interviewCount = await applicationModel.countDocuments({
      user: userId,
      status: "Interview",
    });

    const rejectedCount = await applicationModel.countDocuments({
      user: userId,
      status: "Rejected",
    });

    const offerCount = await applicationModel.countDocuments({
      user: userId,
      status: "Offer",
    });

    const totalPages = Math.ceil(totalApplications / limit);
console.timeEnd("getApplications total");
    return res.status(200).json({
      application: application,
      totalApplications: totalApplications,
      totalInterview: interviewCount,
      totalRejected: rejectedCount,
      totalApplied: appliedCount,
      totalOffer: offerCount,
      totalPages: totalPages,
      currentPage: page,
      success: true,
    });
  } catch (error) {
    next(error);
  }
};

const getApplicationById = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const userId = req.user.userId;

    const application = await applicationModel.findOne({
      _id: applicationId,
      user: userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "user or id does not match",
        success: false,
      });
    }

    return res.status(200).json({
      application: application,
      success: true,
    });
  } catch (error) {
    next(error);
  }
};

const updateApplication = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const userId = req.user.userId;
    const data = req.body || {};

    const updateFields = {};

    if (data.company) {
      updateFields.company = data.company;
    }

    if (data.location) {
      updateFields.location = data.location;
    }

    if (data.jobRole) {
      updateFields.jobRole = data.jobRole;
    }

    if (data.experience) {
      updateFields.experience = data.experience;
    }

    if (data.skills) {
      updateFields.skills = data.skills;
    }

    if (data.status) {
      updateFields.status = data.status;
    }

    if (data.jobUrl) {
      updateFields.jobUrl = data.jobUrl;
    }

    if (data.notes) {
      updateFields.notes = data.notes;
    }

    if (data.degree) {
      updateFields.degree = data.degree;
    }

    if (data.applicationDate !== undefined) {
      updateFields.applicationDate =
        data.applicationDate === "" ? new Date() : data.applicationDate;
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({
        message: "Please send update fields",
        success: false,
      });
    }

    const application = await applicationModel.findOneAndUpdate(
      { _id: applicationId, user: userId },
      updateFields,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!application) {
      return res.status(404).send({
        message: "No application found",
      });
    }

    return res.status(200).json({
      application: application,
    });
  } catch (error) {
    next(error);
  }
};

const deleteApplication = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const userId = req.user.userId;

    const application = await applicationModel.findOneAndDelete({
      _id: applicationId,
      user: userId,
    });

    if (!application) {
      return res.status(404).json({
        message:
          "The application was not found or you don't have permission to delete it.",
        success: false,
      });
    }

    return res.status(200).json({
      message: "application deleted successfully",
      success: true,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
};
