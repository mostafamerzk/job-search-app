import { otpTypes, User } from '../../DB/Models/user.js';
import { Subjects } from '../../utils/email/sendEmail.js';
import { encrypt } from '../../utils/encryption/encryption.js';
import { compareHash,hash } from "../../utils/hashing/hash.js";
import { cloud } from '../../utils/multer/cloudinary.multer.js';
import { send_otp } from '../../utils/otp/otp.event.js';


export const profile = async (req, res,next) => {
    //user data 
    const {username, DOB,mobileNumber, gender} = req.user;
    // return user data    
        return res.status(200).json({
            result: "success",
            data: { username, DOB,mobileNumber, gender} 
        });

};

export const profileImage = async (req,res,next) => {
  const {secure_url,public_id} = await cloud.uploader.upload(req.file.path,{folder:`${process.env.APP_NAME}/user/${req.user._id}/profile`})

  await User.findByIdAndUpdate(
    {
      _id:req.user._id
    },
  {
    profilePic:{secure_url, public_id},
  },
  {
    runValidators:true
  }
)
  if(req.user.profilePic.public_id){
    await cloud.uploader.destroy(req.user.profilePic.public_id);
  }
  return res.status(200).json({message:"profile image uploaded successfully!!"})
  
};

export const profileImageCover = async (req,res,next) => {
  
  const {secure_url,public_id} = await cloud.uploader.upload(req.file.path,{folder:`${process.env.APP_NAME}/user/${req.user._id}/cover`})

  await User.findByIdAndUpdate(
    {
      _id:req.user._id
    },
  {
    coverPic:{secure_url, public_id},
  },
  {
    runValidators:true
  }
)
  if(req.user.coverPic.public_id){
    await cloud.uploader.destroy(req.user.coverPic.public_id);
  }
  return res.status(200).json({message:"cover image uploaded successfully!!"})
  
};
export const deleteProfileImage = async (req, res, next) => {
 
    const user = await User.findById(req.user._id);
    if (!user || !user.profilePic?.public_id) {
      return res.status(400).json({ message: "No profile image to delete." });
    }

    // Delete image from Cloudinary
    await cloud.uploader.destroy(user.profilePic.public_id);

    // Remove image reference from the database
    user.profilePic = undefined;
    await user.save();

    return res.status(200).json({ message: "Profile image deleted successfully." });

};

export const deleteCoverImage = async (req, res, next) => {

    const user = await User.findById(req.user._id);
    if (!user || !user.coverPic?.public_id) {
      return res.status(400).json({ message: "No cover image to delete." });
    }

    // Delete image from Cloudinary
    await cloud.uploader.destroy(user.coverPic.public_id);

    // Remove image reference from the database
    user.coverPic = undefined;
    await user.save();

    return res.status(200).json({ message: "Cover image deleted successfully." });
};


export const updateProfile= async (req,res,next)=>{
  
  const updatedUser = await User.findByIdAndUpdate(
    { _id:req.user._id},
    {...req.body,
        mobileNumber: encrypt({plainText:req.body.mobileNumber})
    },
    {
      runValidators:true,
      returnDocument:'after'
    }
  )
  return res.status(201).json({
    success:"true",
    message:"updated successfully"
    
  })
};

export const changePassword = async(req,res,next)=>{
  const {oldPassword,newPassword}= req.body;

  const user = await User.findById({_id:req.user._id})
  
  if(!compareHash(oldPassword, user.password))
    return next(new Error("Old Password Is Incorrect",{cause:409}))

  user.password=newPassword
  user.changeCredentialTime=Date.now()
  await user.save()
    return res.status(201).json({result:"success", message:"password changed successfully"})
};

export const freezeAcc =async (req,res,next) => {
  
  await User.findByIdAndUpdate(
    {
      _id:req.user._id
    },
    {
      deletedAt:Date.now(),
    },
  )
    return res.status(201).json({result:"success", message:"freezed successfully"})
};

export const sendOtp = async (req,res,next) => {
    const sendedOtp = send_otp.emit('reActivateAcc',req.user.email,Subjects.reActiveAccount,req.user)
    
    if(!sendedOtp)
      return next(new Error("there is something wrong with sending otp process!!",{cause:400}))
    
    return res.status(200).json({message:"otp send successfully"})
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
  
  await User.findByIdAndUpdate(
    {
      _id:req.user._id
    },
    {
      deletedAt:null,changeCredentialTime:Date.now()
    },
    {
      runValidators:true
    }
  )
  return res.status(200).json({message:"Activated success , back to work !!"})

};

export const shareProfile = async (req,res,next) => {
  const {userId} = req.params;
  const user = await User.findOne({_id:userId, deletedAt:null})
//   .select('username mobileNumber profilePic coverPic')
  return user ? res.status(200).json({user:{
    username:user.username,
    mobileNumber:user.mobileNumber,
    profilePic:user.profilePic,
    coverPic:user.coverPic
  }}) : next(new Error("invalid account!!",{cause:404}))  
};

// export const logOut =async (req,res,next) => {
//   const user = await User.findById({email:req.user.email})
//   user.tokens = user.tokens.filter(token => token.token !== req.token)
//   await user.save()
//   return res.status(200).json({message:"logged out successfully!!"})

// }