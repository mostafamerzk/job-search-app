import cron from 'node-cron';
import { User } from '../../DB/Models/user.js';
import { asyncHandler } from '../../utils/error handling/asyncHandler.js';

export const startOTPCleanupJob = () => {
  // Schedule to run every 6 hours
  cron.schedule('0 */6 * * *', asyncHandler(async () => {
    const result = await User.updateMany(
        { "OTP.expiresIn": { $lt: new Date() } },
        { $pull: { OTP: { expiresIn: { $lt: new Date() } } } }
      );
      console.log("welcome from CRON.JS !!");
  }
    
));
};