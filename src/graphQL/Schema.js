import { GraphQLSchema, GraphQLObjectType, GraphQLString, GraphQLID, GraphQLList } from "graphql";
import { Company } from "../DB/Models/company.js";
import { User } from "../DB/Models/user.js";

// User Type
const UserType = new GraphQLObjectType({
    name: "User",
    fields: () => ({
        firstName: { type: GraphQLString },
        lastName: { type: GraphQLString },
        email: { type: GraphQLString },
        bannedAt: { type: GraphQLString }
    })
});

// Company Type
const CompanyType = new GraphQLObjectType({
    name: "Company",
    fields: () => ({
        companyName: { type: GraphQLString },
        bannedAt: { type: GraphQLString },
        approvedByAdmin: { type: GraphQLString }
    })
});

// Root Query
const RootQuery = new GraphQLObjectType({
    name: "RootQueryType",
    fields: {
        getAllData: {
            type: new GraphQLObjectType({
                name: "AllData",
                fields: {
                    users: { type: new GraphQLList(UserType) },
                    companies: { type: new GraphQLList(CompanyType) }
                }
            }),
            async resolve() {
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
        }
    }
});

// Mutations
const Mutation = new GraphQLObjectType({
    name: "Mutation",
    fields: {
        banUser: {
            type: GraphQLString,
            args: { userId: { type: GraphQLID } },
            async resolve(_, { userId }) {
                try {
                    console.log("Banning user:", userId);
                    const user = await User.findByIdAndUpdate(
                        userId,
                        { bannedAt: new Date() },
                        { new: true }
                    );
                    if (!user) throw new Error("User not found");
                    return `User ${user.username} has been banned.`;
                } catch (error) {
                    console.error("Error in banUser:", error);
                    throw new Error("Failed to ban user.");
                }
            }
        },

        unbanUser: {
            type: GraphQLString,
            args: { userId: { type: GraphQLID } },
            async resolve(_, { userId }) {
                try {
                    const user = await User.findByIdAndUpdate(userId, { bannedAt: null }, { new: true });
                    if (!user) throw new Error("User not found");
                    return `User ${user.username} has been unbanned.`;
                } catch (error) {
                    console.error("Error in unbanUser:", error);
                    throw new Error("Failed to unban user.");
                }
            }
        },

        banCompany: {
            type: GraphQLString,
            args: { companyId: { type: GraphQLID } },
            async resolve(_, { companyId }) {
                try {
                    const company = await Company.findByIdAndUpdate(companyId, { bannedAt: new Date() }, { new: true });
                    if (!company) throw new Error("Company not found");
                    return `Company ${company.companyName} has been banned.`;
                } catch (error) {
                    console.error("Error in banCompany:", error);
                    throw new Error("Failed to ban company.");
                }
            }
        },

        unbanCompany: {
            type: GraphQLString,
            args: { companyId: { type: GraphQLID } },
            async resolve(_, { companyId }) {
                try {
                    const company = await Company.findByIdAndUpdate(companyId, { bannedAt: null }, { new: true });
                    if (!company) throw new Error("Company not found");
                    return `Company ${company.companyName} has been unbanned.`;
                } catch (error) {
                    console.error("Error in unbanCompany:", error);
                    throw new Error("Failed to unban company.");
                }
            }
        },

        approveCompany: {
            type: GraphQLString,
            args: { companyId: { type: GraphQLID } },
            async resolve(_, { companyId }) {
                try {
                    const company = await Company.findByIdAndUpdate(companyId, { approvedByAdmin: true }, { new: true });
                    if (!company) throw new Error("Company not found");
                    return `Company ${company.companyName} has been approved.`;
                } catch (error) {
                    console.error("Error in approveCompany:", error);
                    throw new Error("Failed to approve company.");
                }
            }
        }
    }
});

// Export Schema
export const schema = new GraphQLSchema({
    query: RootQuery,
    mutation: Mutation
});
