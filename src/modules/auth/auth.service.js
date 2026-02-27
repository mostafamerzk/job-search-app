import { otpTypes, providers, roles, User } from "../../DB/Models/user.js";
import dotenv from 'dotenv'; 
import { compareHash } from "../../utils/hashing/hash.js";
import { generateToken, verifyToken } from "../../utils/token/token.js";
import { Subjects } from "../../utils/email/sendEmail.js";
import { send_otp } from "../../utils/otp/otp.event.js";
import { OAuth2Client } from "google-auth-library";

dotenv.config();

export const register = async (req, res,next) => {

    // ensure that email not exist
    const existingUser = await User.findOne({ email: req.body.email });
      if (existingUser)
      return next(new Error("Email already in use",{cause:400}));

    // create a new user 
    const user =await User.create({
      ...req.body,
      mobileNumber:req.body.mobileNumber,
      changeCredentialTime:Date.now()
    });
    // console.log(user);
    

    // send activated email
    send_otp.emit('confirmEmail',req.body.email,Subjects.VerifyEmail,user)
    return res.status(201).json({ message: "please, verify your email" });
}

export const login = async (req, res,next) => {
    const { email, password } = req.body;

    // check for email first
    const user = await User.findOne({ email ,provider:providers.system});
    if (!user)
      return next(new Error("Email Not Found!!",{cause:404}));

    // check for password
    if (!compareHash(password, user.password))
      return next(new Error("invalid password!!",{cause:401}));

    return res.status(200).json({
        success: "true",
        message: "login success" ,
        access_token: generateToken({
          payload:{id: user._id, email:user.email},
          options:{expiresIn:process.env.ACCESS_TOKEN_EXPIRE}
        }),
        refresh_token: generateToken({
          payload:{id:user._id,email:user.email},
          options:{expiresIn:process.env.REFRESH_TOKEN_EXPIRE}
        })
      })

};

export const signWithGmail = async (req,res,next) => {
  const {idToken}=req.body;  
  const client = new OAuth2Client();
  async function verify() {
    const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.WEB_CLIENT_ID,  
    });
    const payload = ticket.getPayload();
    return payload
  }
  const { email, given_name: firstName, family_name: lastName, picture,email_verified } = await verify();
  
  if (!email_verified) return next(new Error("Email is invalid!"))
  
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        firstName,
        lastName,
        email,
        provider: 'google',
        isConfirmed: true,
        profilePic: { secure_url: picture },
        role: roles.user
      });
      await user.save();
    }
  if(user.provider !== providers.google) return next(new Error("Invalid Provider!"))

  return res.status(200).json({
    success: "true",
    message: "signup success" ,
    access_token: generateToken({
      payload:{id: user._id, email:user.email},
      options:{expiresIn:process.env.ACCESS_TOKEN_EXPIRE}
    }),
    refresh_token: generateToken({
      payload:{id:user._id,email:user.email},
      options:{expiresIn:process.env.REFRESH_TOKEN_EXPIRE}
    })
  })
  }

  export const loginWithGmail = async (req, res, next) => {
      const { idToken } = req.body;
      const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.WEB_CLIENT_ID,
      });
      const { email } = ticket.getPayload();
  
      let user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'User not found' });
  
      const accessToken = generateToken({ id: user._id });
      res.status(200).json({ accessToken, user });
      return res.status(200).json({
        success: "true",
        message: "login success" ,
        access_token: generateToken({
          payload:{id: user._id, email:user.email},
          options:{expiresIn:process.env.ACCESS_TOKEN_EXPIRE}
        }),
        refresh_token: generateToken({
          payload:{id:user._id,email:user.email},
          options:{expiresIn:process.env.REFRESH_TOKEN_EXPIRE}
        })
      })
  };
  
export const activateAccount = async (req, res,next) => {
    const { otp ,email} = req.body;
    const user = await User.findOne({ email });
    // console.log(user.OTP[0].code, user.OTP[0].expiresIn);
    
    if (!user) return next(new Error("User not found",{cause:400}));

    if(!user.OTP[0].expiresIn > Date.now()) return next(new Error("OTP Expired!",{cause:400}));
    
    // if(!user.OTP[0].type==otpTypes.confirmEmail) return next(new Error("invalid OTP type!",{cause:400}));
    
    if (!compareHash(otp , user.OTP[0].code) || !user.OTP[0].type==otpTypes.confirmEmail )
       return next(new Error("Invalid OTP",{cause:400}));

    user.isConfirmed=true;
    user.OTP[0].used=true;
    await user.save();
    return res.status(200).json({ message: "Account activated successfully" });

};


export const forgetPassword = async (req,res,next) => {
  const {email}= req.body;
  const user = await User.findOne({ email , isConfirmed:true, isDeleted:null});
  
  if(!user) return next(new Error("user not found!",{cause:400}));
  
  send_otp.emit("resetPass",email, Subjects.ResetPassword,user)
  // console.log(email);
  
  return res.status(200).json({message:"otp sent successfully!!"})
};

export const resetPassword = async (req,res,next) => {
  const {otp,password,email}=req.body;
  const user = await User.findOne({ email , isConfirmed:true, deletedAt:null});
  
  if(!user) return next(new Error("user not found!",{cause:400}));

  const otpEntry = user.OTP.find(otp => 
    otp.type === otpTypes.forgetPassword &&
    otp.expiresIn > new Date() && // Check if OTP is not expired
    !otp.used // Check if OTP is not already used
  ); 
  if(!otpEntry) return next(new Error("invalid OTP type or an expired!!") )
  if(!compareHash(otp,otpEntry.code))
    return next(new Error("invalid otp!!"))
 
  user.password= password;
  otpEntry.used=true;
  await user.save()
  return res.status(201).json({message:"try to login now! "})
};

export const newAccessToken = async (req,res,next) => {
  const {refresh_token}= req.body;
  const decoded = verifyToken({token:refresh_token})
  if(!decoded) return next(new Error("Invalid Refresh Token!!",{cause:404}))
    const user = await User.findById(decoded.id)
// console.log(decoded);

  if(!user) return next(new Error("user not found!",{cause:404}))
  
  user.changeCredentialTime=Date.now();
  await user.save();
  
    return res.status(200).json({
     message:"success",
     access_token: generateToken({
      payload:{id:decoded.id,email:decoded.email},
      options:{expiresIn:process.env.ACCESS_TOKEN_EXPIRE}
    })
    })
}