import { Router } from "express";
import { asyncHandler } from "../../utils/error handling/asyncHandler.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { isAuthorized } from "../../middleware/authorization.middleware.js";
import * as jobService from './job.service.js';
import * as jobSchema from './job.validation.js';
import { roles } from "../../DB/Models/user.js";
import { validation } from "../../middleware/validation.middleware.js";

const jobRouter = Router(); 


jobRouter
    .route('/addJob')
    .post(
        asyncHandler(isAuthenticated),
        validation(jobSchema.addJob),
        asyncHandler(jobService.addJob)
    );
jobRouter
    .route('/updateJob/:jobId')
    .patch(
        asyncHandler(isAuthenticated),
        validation(jobSchema.updateJob),
        asyncHandler(jobService.updateJob)
    );
jobRouter
    .route('/deleteJob/:jobId')
    .delete(
        asyncHandler(isAuthenticated),
        validation(jobSchema.deleteJobSchema),
        asyncHandler(jobService.deleteJob)
    );
jobRouter
    .route('/getJobs/:companyId?')
    .get(
        asyncHandler(isAuthenticated),
        asyncHandler(jobService.getJobs)
    );

jobRouter
    .route('/gerFilteredJobs')
    .get(
        asyncHandler(isAuthenticated),
        validation(jobSchema.jobFilterSchema),
        asyncHandler(jobService.getFilteredJobs)
    );

jobRouter
    .route('/jobs/:jobId/applications')
    .get(
        asyncHandler(isAuthenticated),
        validation(jobSchema.jobApplicationSchema),
        asyncHandler(jobService.getJobApplications)
    );


export default jobRouter;
