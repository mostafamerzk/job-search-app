import mongoose from "mongoose";

export const jobLocation={
    onsite:"onsite",
    remotely:"remotely",
    hybrid:"hybrid"
}
export const workingTime={
    full_time:"full-time",
    part_time:"part-time"
}
export const seniorityLevel={
    junior:"junior",
    fresh:"fresh",
    Mid_Level:"Mid-Level",
    Senior:"Senior",
    Team_Lead:"Team-Lead",
    CTO:"CTO"
}
const jobSchema = new mongoose.Schema({
    jobTitle: { type: String, required: true, trim: true },
    jobLocation: { type: String, enum: Object.values(jobLocation), required: true },
    workingTime: { type: String, enum: Object.values(workingTime), required: true },
    seniorityLevel: { type: String, enum: Object.values(seniorityLevel), required: true },
    jobDescription: { type: String, required: true },
    technicalSkills: [{ type: String, required: true }],
    softSkills: [{ type: String, required: true }],
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    closed: { type: Boolean, default: false },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    applications:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Application' }]
}, { timestamps: true });


jobSchema.pre("remove", async function (next) {
    const jobId = this._id;
  
    // Delete all applications related to this job
    await Application.deleteMany({ jobId });
  
    next();
  });
  
export const Job = mongoose.model('Job', jobSchema);
