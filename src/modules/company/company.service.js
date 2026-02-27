import mongoose from 'mongoose';
import { Company } from '../../DB/Models/company.js';
import { otpTypes, User } from '../../DB/Models/user.js';
import { Subjects } from '../../utils/email/sendEmail.js';
import { compareHash } from '../../utils/hashing/hash.js';
import { cloud } from '../../utils/multer/cloudinary.multer.js';
import { send_otp } from '../../utils/otp/otp.event.js';

export const addCompany = async (req, res, next) => {

    const { companyName, companyEmail, ...rest } = req.body;

    console.log(companyName);
    
    const existingCompany = await Company.findOne({
        $or: [{ companyName }, { companyEmail }]
    });
    if (existingCompany) return next(new Error("Company name or email already exists", { cause: 400 }));

    // console.log("from add company service ");
        console.log(req.files['legalAttachment']);
        
      const {secure_url,public_id} = await cloud.uploader.upload(req.files['legalAttachment'][0].path,{folder:`${process.env.APP_NAME}/company/${req.user._id}/legal_Attachment`})
    
    const newCompany = await Company.create({ ...rest,legalAttachment:{secure_url,public_id}, companyName, companyEmail, createdBy: req.user._id });
    
    res.status(201).json({ message: "Company added successfully", company: newCompany });
};

export const updateCompany =async (req,res,next) => {
    const company = await Company.findOneAndUpdate({
        createdBy:req.user._id,

    },
    {
        ...req.body,
    },
    {
        runValidators:true
    }
 );
 if(!company) return next(new Error("Company not found", { cause: 404 }))
return res.status(201).json({
    success:"true",
    message:"updated successfully"
    
  })
};

export const freezeCompany =async (req,res,next) => {
  
  await Company.findOneAndUpdate(
    {
      createdBy:req.user._id
    },
    {
      deletedAt:Date.now(),
    },
  )
    return res.status(201).json({result:"success", message:"freezed successfully"})
};

export const sendOtp = async (req,res,next) => {
    const sendedOtp = send_otp.emit('reActivateAcc',req.company.companyEmail,Subjects.reActiveAccount,req.user)
    
    if(!sendedOtp)
      return next(new Error("there is something wrong with sending otp process!!",{cause:400}))
    
    return res.status(200).json({message:"otp sent successfully"})
};

export const verifyOtp = async (req,res,next) => {
  const {otp}= req.body;
  const user = await User.findOne({ email:req.user.email , isConfirmed:true});
    
    if(!user) return next(new Error("user not found!",{cause:400}));
  
    const otpEntry = user.OTP.find(otp => 
      otp.type === otpTypes.reActivateEmail &&
      otp.expiresIn > new Date() && // Check if OTP is not expired
      !otp.used // Check if OTP is not already used
    ); 
    if(!otpEntry) return next(new Error("invalid OTP type or an expired!!") )
    
    if(!compareHash(otp,otpEntry.code))
      return next(new Error("invalid otp!!"))
  
  await Company.findOneAndUpdate(
    {
      createdBy:req.user._id
    },
    {
      deletedAt:null
    },
    {
      runValidators:true
    }
  )
  return res.status(200).json({message:"Activated success , back to work !!"})
};

export const updateCompanyLogo = async (req,res,next) => {
  const {secure_url,public_id} = await cloud.uploader.upload(req.file.path,{folder:`${process.env.APP_NAME}/company/${req.user._id}/logo`})

  await Company.findByIdAndUpdate(
    {
      _id:req.company._id
    },
  {
    logo:{secure_url, public_id},
  },
  {
    runValidators:true
  }
)
  if(req.company.logo.public_id){
    await cloud.uploader.destroy(req.company.logo.public_id);
  }
  return res.status(200).json({message:"logo uploaded successfully!!"})
  
};

export const updateCompanyCoverPic = async (req,res,next) => {
  
  const {secure_url,public_id} = await cloud.uploader.upload(req.file.path,{folder:`${process.env.APP_NAME}/company/${req.user._id}/cover`})

  await Company.findByIdAndUpdate(
    {
      _id:req.company._id
    },
  {
    coverPic:{secure_url, public_id},
  },
  {
    runValidators:true
  }
)
  if(req.company.coverPic.public_id){
    await cloud.uploader.destroy(req.company.coverPic.public_id);
  }
  return res.status(200).json({message:"cover image uploaded successfully!!"})
  
};
export const deleteCompanyLogo = async (req, res, next) => {
 
    const company = await Company.findById(req.company._id);
    if (!company || !company.logo?.public_id) {
      return res.status(400).json({ message: "No logo to delete." });
    }

    // Delete image from Cloudinary
    await cloud.uploader.destroy(company.logo.public_id);

    // Remove image reference from the database
    company.logo = undefined;
    await company.save();

    return res.status(200).json({ message: "logo deleted successfully." });

};

export const deleteCompanyCoverImage = async (req, res, next) => {

    const company = await Company.findById(req.company._id);
    if (!company || !company.coverPic?.public_id) {
      return res.status(400).json({ message: "No Cover Image to delete." });
    }

    // Delete image from Cloudinary
    await cloud.uploader.destroy(company.coverPic.public_id);

    // Remove image reference from the database
    company.coverPic = undefined;
    await company.save();

    return res.status(200).json({ message: "Cover image deleted successfully." });
};

export const searchCompanyByName = async (req, res, next) => {

    const { name } = req.query;
  
      if (!name) {
        return next(new Error("Company name is required for search", { cause: 400 }));
      }
  
      // Perform case-insensitive search
      const companies = await Company.find({
        companyName: { $regex: name, $options: "i" }, // Case-insensitive search
      }).select("logo coverPic companyName description industry companyEmail address -_id");
  
      if (companies.length === 0) {
        return res.status(200).json({ success: true, message: "No matching companies found", data: [] });
      }
  
      return res.status(200).json({
        success: true,
        data: companies,
      });
  };

export const getCompanyWithJobs = async (req, res, next) => {

    const { companyId } = req.params;
  
      const company = await Company.findById(companyId).populate("jobs");
  
      if (!company) {
        return next(new Error("Company not found", { cause: 404 }));
      }
  
      return res.status(200).json({
        success: true,
        data: company,
      });
  };
  