import { Router  } from "express";
import * as authService from './auth.service.js'
import { asyncHandler } from "../../utils/error handling/asyncHandler.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as authSchemas from '../auth/auth.validation.js'
import { isAuthenticated } from "../../middleware/auth.middleware.js";

const authRouter = Router();

authRouter
    .route('/register')
    // .post(authService.login)
    .post(validation(authSchemas.register),asyncHandler(authService.register));
authRouter
    .route('/login')
    .post(validation(authSchemas.login),asyncHandler(authService.login))
authRouter
    .route('/signWithGmail')
    .post(asyncHandler(authService.loginWithGmail))
authRouter
    .route('/loginWithGmail')
    .post(asyncHandler(authService.loginWithGmail))
authRouter
    .route('/activate_account')
    .post(asyncHandler(authService.activateAccount))
authRouter
    .route('/forgetPassword')
    .post(validation(authSchemas.forgetPass),asyncHandler(authService.forgetPassword))
authRouter
    .route('/resetPassword')
    .post(validation(authSchemas.resetPass),asyncHandler(authService.resetPassword))

authRouter
    .route('/new_access_token')
    .post(validation(authSchemas.newAccess),asyncHandler(authService.newAccessToken))

export default authRouter;