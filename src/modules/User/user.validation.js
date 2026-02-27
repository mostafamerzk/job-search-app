import joi from 'joi';
import { isValidObjectId } from '../../middleware/validation.middleware.js';
import { genders } from '../../DB/Models/user.js';

const minAge = 18;
const currentDate = new Date();
const minDOB = new Date(
  currentDate.getFullYear() - minAge,
  currentDate.getMonth(),
  currentDate.getDate()
);
export const updateUser = joi.object({
  //mobileNumber, DOB ,firstName, lastName, Gender
    firstName: joi.string().min(5).max(15).required().trim().messages({
      "string.min": "First name must be at least 5 characters long",
      "string.max": "First name must be at most 15 characters long",
      "string.empty": "First name is required",
    }),
    lastName: joi.string().min(5).max(15).required().trim().messages({
      "string.min": "Last name must be at least 5 characters long",
      "string.max": "Last name must be at most 15 characters long",
      "string.empty": "Last name is required",
    }),
    DOB: joi.date().iso().max('now').less(minDOB).messages({
      "date.max": "Date of birth must be before today",
      "date.less": "You must be at least 18 years old",
    }),
    gender: joi.string().valid(...Object.values(genders)).required().messages({
      "any.only": "Invalid gender",
      "string.empty": "Gender is required",
    }),
    mobileNumber: joi.string().pattern(new RegExp('^01[0-9]{9}$')).required().messages({
      "string.pattern.base": "Invalid mobile number format",
      "string.empty": "Mobile number is required",
    }),
    }).required().messages({
      "object.unknown": "Unknown field",
    });

export const updateEmail = joi.object({
  email:joi.string().email().required().messages({
    "string.email": "Invalid email format",
    "string.empty": "Email is required",
  }),  
  password:joi.string().required().messages({
    "string.empty": "Password is required",
  })
}).required().messages({
  "object.unknown": "Unknown field",
});

export const changePassword = joi.object({
    oldPassword:joi.string().required().messages({
      "string.empty": "Old password is required",
    }),
    newPassword: joi.string().min(8).not(joi.ref("oldPassword")).required().messages({
      "string.min": "New password must be at least 8 characters long",
      "any.invalid": "New password must not be the same as old password",
      "string.empty": "New password is required",
    }),
    confirmPassword:joi.string().valid(joi.ref("newPassword")).required().messages({
      "any.only": "Confirm password must match new password",
      "string.empty": "Confirm password is required",
    })
}).required().messages({
  "object.unknown": "Unknown field",
});

export const shareProfile = joi.object({
  userId: joi.custom(isValidObjectId).required().messages({
    "any.custom": "Invalid user ID",
    "string.empty": "User ID is required",
  })
}).required().messages({
  "object.unknown": "Unknown field",
});