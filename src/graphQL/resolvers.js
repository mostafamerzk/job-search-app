import { Company } from "../DB/Models/company.js";
import { User } from "../DB/Models/user.js";

export const resolvers = {
    Query: {
        getAllData: async () => {
            try {
                console.log("Fetching users and companies...");
                const users = await User.find().lean();
                const companies = await Company.find().lean();
                return { users, companies };
            } catch (error) {
                console.error("Error in getAllData:", error);
                throw new Error("Failed to fetch data.");
            }
        }
    },

    Mutation: {  
        banUser: async (_, { userId }) => {  
            try {
                console.log("banUser called with userId:", userId);
                
                if (!userId) throw new Error("User ID is required"); 

                const user = await User.findByIdAndUpdate(
                    userId, 
                    { bannedAt: new Date() }, 
                    { new: true }
                );

                if (!user) throw new Error("User not found");

                console.log("Banned User:", user);
                return `User ${user.username} has been banned.`;
            } catch (error) {
                console.error("Error in banUser:", error);
                throw new Error("Failed to ban user.");
            }
        },

        unbanUser: async (_, { userId }) => {
            try {
                const user = await User.findByIdAndUpdate(
                    userId,
                    { bannedAt: null }, 
                    { new: true }
                );
                if (!user) throw new Error("User not found");

                return `User ${user.username} has been unbanned.`;
            } catch (error) {
                console.error("Error in unbanUser:", error);
                throw new Error("Failed to unban user.");
            }
        },

        banCompany: async (_, { companyId }) => {
            try {
                const company = await Company.findByIdAndUpdate(
                    companyId, 
                    { bannedAt: new Date() }, 
                    { new: true }
                );
                if (!company) throw new Error("Company not found");

                return `Company ${company.companyName} has been banned.`;
            } catch (error) {
                console.error("Error in banCompany:", error);
                throw new Error("Failed to ban company.");
            }
        },

        unbanCompany: async (_, { companyId }) => {
            try {
                const company = await Company.findByIdAndUpdate(
                    companyId, 
                    { bannedAt: null }, 
                    { new: true }
                );
                if (!company) throw new Error("Company not found");

                return `Company ${company.companyName} has been unbanned.`;
            } catch (error) {
                console.error("Error in unbanCompany:", error);
                throw new Error("Failed to unban company.");
            }
        },

        approveCompany: async (_, { companyId }) => {
            try {
                const company = await Company.findByIdAndUpdate(
                    companyId, 
                    { approvedByAdmin: true }, 
                    { new: true }
                );
                if (!company) throw new Error("Company not found");

                return `Company ${company.companyName} has been approved.`;
            } catch (error) {
                console.error("Error in approveCompany:", error);
                throw new Error("Failed to approve company.");
            }
        }
    }
};
