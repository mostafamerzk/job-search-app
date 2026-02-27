// company.routes.js
import Router from 'express';
import { isAuthenticated } from '../../middleware/auth.middleware.js';
import { isAuthorized } from '../../middleware/authorization.middleware.js';
import { validation } from '../../middleware/validation.middleware.js';
import * as companySchema from './company.validation.js';
import * as companyService from "./company.service.js"
import { roles } from '../../DB/Models/user.js';
import { uploadCloudFile } from '../../utils/multer/cloud.multer.js';
import { fileValidations } from '../../utils/multer/local.multer.js';
import { asyncHandler } from '../../utils/error handling/asyncHandler.js';

const companyRouter = Router();

companyRouter.route('/addCompany')
    .post(
        asyncHandler(isAuthenticated),
        (isAuthorized(roles.user)),
        uploadCloudFile(fileValidations.Image).fields([
            { name: "legalAttachment", maxCount: 3 }
          ]),
          (req,res,next)=>{
            if (req.body.companyData) {
                    req.body = { ...JSON.parse(req.body.companyData), ...req.body };
                console.log(req.body.companyData);
            }
            
            next()
        },
        validation(companySchema.addCompany),
        asyncHandler(companyService.addCompany)
    );
companyRouter.route('/updateCompany')
    .patch(
        asyncHandler(isAuthenticated),
        (isAuthorized(roles.user)),
        validation(companySchema.updateCompany),
        asyncHandler(companyService.updateCompany)
    );
companyRouter.route("/freezeCompany")
    .delete(
        asyncHandler(isAuthenticated),
        (isAuthorized(roles.user,roles.admin)),
        asyncHandler(companyService.freezeCompany)
    )
companyRouter
        .route('/sendOtp')
        .get(
            asyncHandler(isAuthenticated),
            isAuthorized(roles.user,roles.admin),
            asyncHandler(companyService.sendOtp)
        )
companyRouter
        .route('/verifyOtp')
        .post(
            asyncHandler(isAuthenticated),
            isAuthorized(roles.user,roles.admin),
            asyncHandler(companyService.verifyOtp)
        )
companyRouter
        .route('/uploadLogo')
        .post(
                asyncHandler(isAuthenticated),
                isAuthorized(roles.user),
                uploadCloudFile(fileValidations.Image).single("image"),
                asyncHandler(companyService.updateCompanyLogo)
    )
companyRouter
    .route('/uploadCover')
    .post(
        asyncHandler(isAuthenticated),
        isAuthorized(roles.user),
        uploadCloudFile(fileValidations.Image).single("image"),
        asyncHandler(companyService.updateCompanyCoverPic)
    )
companyRouter
    .route('/deleteLogo')
    .delete (
        asyncHandler(isAuthenticated),
        isAuthorized(roles.user),
        asyncHandler(companyService.deleteCompanyLogo)
    )
companyRouter
    .route('/deleteCover')
    .delete(
        asyncHandler(isAuthenticated),
        isAuthorized(roles.user),
        asyncHandler(companyService.deleteCompanyCoverImage)
    )
companyRouter
    .route('/search')
    .get(
        asyncHandler(isAuthenticated),
        isAuthorized(roles.user),
        validation(companySchema.searchByName),
        asyncHandler(companyService.searchCompanyByName)
    )
companyRouter
    .route('/getCompanyJobs/:companyId')
    .get(
        asyncHandler(isAuthenticated),
        isAuthorized(roles.user),
        validation(companySchema.getCompanyJobs),
        asyncHandler(companyService.getCompanyWithJobs)
    )
// userRouter
//     .route('/profile/changePassword')
//     .patch(
//         asyncHandler(isAuthenticated),
//         isAuthorized(roles.user),
//         validation(userSchema.changePassword),
//         asyncHandler(userService.changePassword)
//     )

    
// userRouter
//     .route('/profile/:userId')
//     .get(
//         validation(userSchema.shareProfile),
//         asyncHandler(userService.shareProfile)
//     )

export default companyRouter;
