import joi from 'joi';
import { genders } from '../../DB/Models/user.js';

const minAge = 18;
const currentDate = new Date();
const minDOB = new Date(
  currentDate.getFullYear() - minAge,
  currentDate.getMonth(),
  currentDate.getDate()
);
// register schema
export const register = joi.object({
    firstName: joi.string().min(5).max(15).required().trim().messages({
        'string.min': 'First name must be at least 5 characters long',
        'string.max': 'First name must be at most 15 characters long',
        'string.required': 'First name is required',
        'string.trim': 'First name must not contain leading or trailing spaces'
    }),
    lastName: joi.string().min(5).max(15).required().trim().messages({
        'string.min': 'Last name must be at least 5 characters long',
        'string.max': 'Last name must be at most 15 characters long',
        'string.required': 'Last name is required',
        'string.trim': 'Last name must not contain leading or trailing spaces'
    }),
    email: joi.string().email().required().lowercase().messages({
        'string.email': 'Email must be a valid email address',
        'string.required': 'Email is required',
        'string.lowercase': 'Email must be in lowercase'
    }),
    password: joi.string().trim().required().messages({
        'string.required': 'Password is required',
        'string.trim': 'Password must not contain leading or trailing spaces'
    }),
    confirmPassword: joi.string().valid(joi.ref("password")).required().messages({
        'string.required': 'Confirm password is required',
        'any.only': 'Confirm password must match password'
    }),
    DOB: joi.date().iso().max('now').less(minDOB).messages({
        'date.max': 'Date of birth must be before today',
        'date.less': 'Date of birth must be at least 18 years ago'
    }),
    gender: joi.string().valid(...Object.values(genders)).required().messages({
        'string.required': 'Gender is required',
        'any.only': 'Gender must be one of the allowed values'
    }),
    mobileNumber: joi.string().pattern(new RegExp('^01[0-9]{9}$')).required().messages({
        'string.pattern.base': 'Mobile number must be in the format 01xxxxxxxxx',
        'string.required': 'Mobile number is required'
    })
}).required().messages({
    'object.required': 'Registration data is required'
});

// login schema
export const login = joi.object({
    email: joi.string().email().required().lowercase().messages({
        'string.email': 'Email must be a valid email address',
        'string.required': 'Email is required',
        'string.lowercase': 'Email must be in lowercase'
    }),
    password: joi.string().min(8).required().messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.required': 'Password is required'
    })
}).required().messages({
    'object.required': 'Login data is required'
});

// forget password schema
export const forgetPass = joi.object({
    email: joi.string().email().required().lowercase().messages({
        'string.email': 'Email must be a valid email address',
        'string.required': 'Email is required',
        'string.lowercase': 'Email must be in lowercase'
    })
}).required().messages({
    'object.required': 'Email is required'
});

// reset password schema
export const resetPass = joi.object({
    otp: joi.string().required().messages({
        'string.required': 'OTP is required'
    }),
    email: joi.string().email().required().lowercase().messages({
        'string.email': 'Email must be a valid email address',
        'string.required': 'Email is required',
        'string.lowercase': 'Email must be in lowercase'
    }),
    password: joi.string().min(8).required().messages({
        'string.min': 'Password must be at least 8 characters long',
        'string.required': 'Password is required'
    }),
    confirmPassword: joi.string().valid(joi.ref("password")).required().messages({
        'string.required': 'Confirm password is required',
        'any.only': 'Confirm password must match password'
    })
}).required().messages({
    'object.required': 'Reset password data is required'
});

// new access token schema
export const newAccess = joi.object({
    refresh_token: joi.string().required().messages({
        'string.required': 'Refresh token is required'
    })
}).required().messages({
    'object.required': 'Refresh token is required'
});