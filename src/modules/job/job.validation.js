import Joi from "joi";
import { jobLocation, seniorityLevel, workingTime } from "../../DB/Models/jop.js";
import { isValidObjectId } from "../../middleware/validation.middleware.js";

export const jobFilterSchema = Joi.object({
    workingTime: Joi.string().valid(...Object.values(workingTime)),
    jobLocation: Joi.string().valid(...Object.values(jobLocation)),
    seniorityLevel: Joi.string().valid(...Object.values(seniorityLevel)),
    jobTitle: Joi.string().trim(),
    technicalSkills: Joi.string().trim(), 
    skip: Joi.number().integer().min(0).default(0),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().valid("createdAt", "updatedAt").default("createdAt"),
  });

  export const jobApplicationSchema = Joi.object({
    jobId: Joi.custom(isValidObjectId).required(),
    skip: Joi.number().integer().min(0).default(0),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().valid("createdAt", "updatedAt").default("createdAt"),
  });

export const addJob = Joi.object({
    jobTitle: Joi.string().trim().required(),
    jobLocation: Joi.string().valid(...Object.values(jobLocation)).required(),
    workingTime: Joi.string().valid(...Object.values(workingTime)).required(),
    seniorityLevel: Joi.string().valid(...Object.values(seniorityLevel)).required(),
    jobDescription: Joi.string().required(),
    technicalSkills: Joi.array().items(Joi.string().required()).min(1).required(),
    softSkills: Joi.array().items(Joi.string().required()).min(1).required(),
    companyId: Joi.custom(isValidObjectId).required()
});

export const updateJob = Joi.object({
    jobId:Joi.custom(isValidObjectId).required(),
    jobTitle: Joi.string().trim(),
    jobLocation: Joi.string().valid(...Object.values(jobLocation)),
    workingTime: Joi.string().valid(...Object.values(workingTime)),
    seniorityLevel: Joi.string().valid(...Object.values(seniorityLevel)),
    jobDescription: Joi.string(),
    technicalSkills: Joi.array().items(Joi.string()).min(1),
    softSkills: Joi.array().items(Joi.string()).min(1),
    closed: Joi.boolean(),
    updatedBy: Joi.custom(isValidObjectId)
});

export const deleteJobSchema = Joi.object({
    jobId: Joi.custom(isValidObjectId).required(),
  });
