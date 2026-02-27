import mongoose from "mongoose";

export const numberOfEmployees={
    one_ten:'1-10',
    eleven_twenty: '11-20',
    twentyone_fifty: '21-50',
    fiftyone_hundred: '51-100',
    hundred_plus: '100+'
}
const companySchema = new mongoose.Schema({
    companyName: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    industry: { type: String, required: true },
    address: { type: String, required: true },
    numberOfEmployees: { type: String, enum: Object.values(numberOfEmployees), required: true },
    companyEmail: { type: String, required: true, unique: true, trim: true, lowercase: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    logo: {
        secure_url: { type: String, default: null },
        public_id: { type: String, default: null }
    },
    coverPic: {
        secure_url: { type: String, default: null },
        public_id: { type: String, default: null }
    },
    HRs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    bannedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
    legalAttachment: {
        secure_url: { type: String, required: true },
        public_id: { type: String, required: true }
    },
    approvedByAdmin: { type: Boolean, default: false },
    jobs:[{type:mongoose.Types.ObjectId, ref: "Job"}]
}, { timestamps: true });


  companySchema.pre("remove", async function (next) {
    const companyId = this._id;
  
    // Delete all jobs related to this company
    await Job.deleteMany({ companyId });
  
    // Remove all HRs (optional: notify them)
    await User.updateMany({ _id: { $in: this.HRs } }, { $pull: { companies: companyId } });
  
    next();
  });
  
export const Company = mongoose.model('Company', companySchema);
