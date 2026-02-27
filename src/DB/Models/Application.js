
import mongoose from "mongoose";
export const appStatus={
    pending: 'pending', 
    accepted: 'accepted', 
    viewed: 'viewed', 
    inConsideration: 'in consideration', 
    rejected: 'rejected'
}
const applicationSchema = new mongoose.Schema({
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userCV: {
        secure_url: { type: String, required: true },
        public_id: { type: String, required: true }
    },
    status: { 
        type: String, 
        enum: Object.values(appStatus), 
        default: appStatus.pending 
    }
}, { timestamps: true });

export const Application = mongoose.model('Application', applicationSchema);