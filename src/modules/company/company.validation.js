// company.validation.js
import Joi from 'joi';
import { numberOfEmployees } from '../../DB/Models/company.js';
import { isValidObjectId } from '../../middleware/validation.middleware.js';

export const addCompany = Joi.object({
    companyName: Joi.string().trim().required().messages({
        'string.base': 'Company name must be a string',
        'string.empty': 'Company name cannot be empty',
        'any.required': 'Company name is required'
    }),
    description: Joi.string().required().messages({
        'string.base': 'Description must be a string',
        'string.empty': 'Description cannot be empty',
        'any.required': 'Description is required'
    }),
    industry: Joi.string().required().messages({
        'string.base': 'Industry must be a string',
        'string.empty': 'Industry cannot be empty',
        'any.required': 'Industry is required'
    }),
    address: Joi.string().required().messages({
        'string.base': 'Address must be a string',
        'string.empty': 'Address cannot be empty',
        'any.required': 'Address is required'
    }),
    numberOfEmployees: Joi.string().valid(...Object.values(numberOfEmployees)).required().messages({
        'string.base': 'Number of employees must be a string',
        'string.empty': 'Number of employees cannot be empty',
        'any.required': 'Number of employees is required',
        'any.only': 'Number of employees must be one of the allowed values'
    }),
    companyEmail: Joi.string().email().trim().lowercase().required().messages({
        'string.base': 'Company email must be a string',
        'string.empty': 'Company email cannot be empty',
        'any.required': 'Company email is required',
        'string.email': 'Company email must be a valid email'
    }),
    HRs: Joi.array().items(Joi.custom(isValidObjectId)).required().messages({
        'array.base': 'HRs must be an array',
        'array.empty': 'HRs cannot be empty',
        'any.required': 'HRs is required',
        'array.includes': 'HRs must contain only valid object IDs'
    })
}).required().messages({
    'object.base': 'Add company data must be an object',
    'object.empty': 'Add company data cannot be empty',
    'any.required': 'Add company data is required'
})

export const updateCompany = Joi.object({
    companyName: Joi.string().trim().messages({
        'string.base': 'Company name must be a string',
        'string.empty': 'Company name cannot be empty'
    }),
    description: Joi.string().messages({
        'string.base': 'Description must be a string',
        'string.empty': 'Description cannot be empty'
    }),
    industry: Joi.string().messages({
        'string.base': 'Industry must be a string',
        'string.empty': 'Industry cannot be empty'
    }),
    address: Joi.string().messages({
        'string.base': 'Address must be a string',
        'string.empty': 'Address cannot be empty'
    }),
    numberOfEmployees: Joi.string().valid(...Object.values(numberOfEmployees)).messages({
        'string.base': 'Number of employees must be a string',
        'string.empty': 'Number of employees cannot be empty',
        'any.only': 'Number of employees must be one of the allowed values'
    }),
    companyEmail: Joi.string().email().trim().lowercase().messages({
        'string.base': 'Company email must be a string',
        'string.empty': 'Company email cannot be empty',
        'string.email': 'Company email must be a valid email'
    }),
    HRs: Joi.array().items(Joi.custom(isValidObjectId)).messages({
        'array.base': 'HRs must be an array',
        'array.empty': 'HRs cannot be empty',
        'array.includes': 'HRs must contain only valid object IDs'
    })
}).required().messages({
    'object.base': 'Update company data must be an object',
    'object.empty': 'Update company data cannot be empty',
    'any.required': 'Update company data is required'
})

export const searchByName = Joi.object({
    name: Joi.string().required().messages({
        'string.base': 'Name must be a string',
        'string.empty': 'Name cannot be empty',
        'any.required': 'Name is required'
    })
})

export const getCompanyJobs = Joi.object({
    companyId: Joi.custom(isValidObjectId).required().messages({
        'any.required': 'Company ID is required',
        'any.custom': 'Company ID must be a valid object ID'
    })
})

