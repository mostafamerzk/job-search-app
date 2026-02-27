import { Job } from "../../DB/Models/jop.js";
import { Company } from "../../DB/Models/company.js";



export const getJobs = async (req, res, next) => {
  
    let { companyId } = req.params; 
    let { search, skip = 0, limit = 10, sort = "createdAt" } = req.query;

    let filter = {};

    // If searching for a company by name
    if (search) {
      const company = await Company.findOne({ companyName: new RegExp(search, "i") });
      if (company) {
        filter.companyId = company._id;
      } else {
        return next(new Error("Company not found" ,{cause:400}));
      }
    }

    // If fetching jobs for a specific company
    if (companyId) {
      filter.companyId = companyId;
    }

    // Count total jobs matching criteria
    const total = await Job.countDocuments(filter);

    // Get Jobs with pagination & sorting
    const jobs = await Job.find(filter)
      .skip(Number(skip))
      .limit(Number(limit))
      .sort({ [sort]: -1 });

    res.status(200).json({ total, jobs });
};

//get filtered jobs
export const getFilteredJobs = async (req, res, next) => {

      let { workingTime, jobLocation, seniorityLevel, jobTitle, technicalSkills, skip = 0, limit = 10, sort = "createdAt" } = req.query;
      
      let filter = {};
  
      if (workingTime) filter.workingTime = workingTime;
      if (jobLocation) filter.jobLocation = jobLocation;
      if (seniorityLevel) filter.seniorityLevel = seniorityLevel;
      if (jobTitle) filter.jobTitle = new RegExp(jobTitle, "i"); 
      if (technicalSkills) {
        const skillsArray = technicalSkills.split(",").map(skill => skill.trim());
        filter.technicalSkills = { $in: skillsArray }; 
      }
  
      const total = await Job.countDocuments(filter);
  
      const jobs = await Job.find(filter)
        .skip(Number(skip))
        .limit(Number(limit))
        .sort({ [sort]: -1 });
  
      res.status(200).json({ total, jobs });
    
  };
  
//get applications for a specific job
export const getJobApplications = async (req, res, next) => {
    
      const { jobId } = req.params;
      const { skip = 0, limit = 10, sort = "createdAt" } = req.query;
  
      // Find the job & populate applications
      const job = await Job.findById(jobId)
        .populate({
          path: "applications",
          populate: { path: "userId", select: "name email phone resume" }, 
        });
  
      if (!job) return next(new Error("Job Not Found!"))
  
      // Apply pagination & sorting
      const applications = job.applications
        .sort((a, b) => (a[sort] < b[sort] ? 1 : -1)) 
        .slice(Number(skip), Number(skip) + Number(limit));
  
      res.status(200).json({ total: job.applications.length, applications });
  };

// add new job
export const addJob = async (req, res) => {

        const {companyId } = req.body;
        const userId = req.user._id;
        console.log(userId);
        
        // Check if the user is HR or Owner in the company
        const company = await Company.findOne({ _id: companyId, $or: [{ createdBy: userId }, { HRs: userId }] });
        if (!company) return next(new Error("Unauthorized to add a job for this company!"));

    const job = await Job.create({ ...req.body, addedBy: userId });
    
    company.jobs.push(job._id)
    await company.save();
        res.status(201).json({ message: "Job added successfully" });
    
};

// update job
export const updateJob = async (req, res) => {
    
        const { jobId } = req.params;
        const userId = req.user.id;

        // Ensure only the job owner (company owner) can update
        const job = await Job.findById(jobId).populate("companyId");
        if (!job) return next(new Error("Job Not Found!"))

        console.log(job);

        if (job.companyId.createdBy.toString() !== userId) {
          return next(new Error("Unauthorized to update this job")) ;
        }

        await Job.findByIdAndUpdate(jobId,{...req.body,updatedBy:userId},{runValidators:true})
        res.status(200).json({ message: "Job updated successfully" });
   
};

//delete job
export const deleteJob = async (req, res) => {
    
        const { jobId } = req.params;
        const userId = req.user.id;

        // ensure only the HR of the related company can delete the job
        const job = await Job.findById(jobId).populate("companyId");
        if (!job) return next( new Error("Job not found"));

        const company = await Company.findById(job.companyId);
        if (!company.HRs.includes(userId)) {
            return next(new Error("Unauthorized to delete this job" ));
        }

    await job.deleteOne();
    

        res.status(200).json({ message: "Job deleted successfully" });
    
};
