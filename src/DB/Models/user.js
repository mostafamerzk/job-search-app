import mongoose from "mongoose";
import { hash } from "../../utils/hashing/hash.js";
import { decrypt, encrypt } from "../../utils/encryption/encryption.js";

export const otpTypes ={
    confirmEmail:'confirmEmail',
    forgetPassword:'forgetPassword',
    reActivateEmail:"reActivateEmail"
}
export const roles={
    user:"user",
    admin:"admin"
} 
export const providers={
    google:"google",
    facebook:"facebook",
    system:"system"
}
export const genders={
    male:"male",
    female:"female",
}
const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: (data)=>{
        return data?.provider == providers.google ? false : true ;
    }, },
    provider: { type: String, enum: Object.values(providers), default: providers.system },
    gender: { type: String, enum: Object.values(genders) },
    DOB: { type: Date, validate: {
        validator: function(value) {
            const age = Math.floor((Date.now() - new Date(value).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
            return age >= 18;
        },
        message: 'User must be at least 18 years old.'
    }},
    mobileNumber: { type: String },
    role: { type: String, enum: Object.values(roles), default: 'user' },
    isConfirmed: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    bannedAt: { type: Date, default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changeCredentialTime: { type: Date },
    profilePic: {
        secure_url: { type: String, default: null },
        public_id: { type: String, default: null }
    },
    coverPic: {
        secure_url: { type: String, default: null },
        public_id: { type: String, default: null }
    },
    OTP: [{
        code: { type: String, required: true }, 
        type: { type: String, enum: Object.values(otpTypes), required: true },
        expiresIn: { 
            type: Date,
            required: true,
            default: () => new Date(Date.now() + 10 * 60 * 1000) ,
        },
        used:{ type: Boolean, default: false}
}]
}, { timestamps: true });

// Virtual Field for username
userSchema.virtual('username').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        this.password = hash({plainText:this.password});
    }
    next();
});
// encrypt mobileNumber before saving
userSchema.pre('save', async function(next) {
    if (this.isModified('mobileNumber')) {
        this.mobileNumber = encrypt({plainText:this.mobileNumber});
    }
    next();
});
// decrypt mobileNumber after retrieving from db
userSchema.post(/^find/, function (docs) {
    if (Array.isArray(docs)) {
        docs.forEach((doc) => {
            if (doc.mobileNumber && typeof doc.mobileNumber === "string") {  // ✅ Ensure it's a valid string
                try {
                    doc.mobileNumber = decrypt({ cipher: doc.mobileNumber });
                } catch (error) {
                    console.error("Error decrypting mobileNumber:", error);
                }
            }
        });
    } else if (docs) {
        if (docs.mobileNumber && typeof docs.mobileNumber === "string") {
            try {
                docs.mobileNumber = decrypt({ cipher: docs.mobileNumber });
            } catch (error) {
                console.error("Error decrypting mobileNumber:", error);
            }
        }
    }
});
userSchema.pre("remove", async function (next) {
    const userId = this._id;
  
    // Delete user's jobs
    await Job.deleteMany({ createdBy: userId });
  
    // Remove user from companies (if HR)
    await Company.updateMany({ HRs: userId }, { $pull: { HRs: userId } });
  
    // Handle company ownership (prevent or transfer)
    const userCompanies = await Company.find({ owner: userId });
    for (const company of userCompanies) {
      // Optionally transfer ownership before deleting
      company.owner = null; // Or transfer to another admin
      await company.save();
    }
  
    next();
  });
  
  
export const User = mongoose.model("Users", userSchema);