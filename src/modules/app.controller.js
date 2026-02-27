import rateLimit from 'express-rate-limit'; 
import helmet from 'helmet'; 
import cors from 'cors'; 
import authRouter from './auth/auth.controller.js';
import userRouter from './User/user.controller.js';
import companyRouter from './company/company.controller.js'; 
import jobRouter from './job/jop.controller.js'; 
import { globalHandler } from '../utils/error handling/globalHandler.js';
import { isAuthenticated } from '../middleware/auth.middleware.js';
import { isAuthorized } from '../middleware/authorization.middleware.js';
import { roles } from '../DB/Models/user.js';
import { asyncHandler } from '../utils/error handling/asyncHandler.js';
import { createHandler } from 'graphql-http/lib/use/express';
import { schema } from '../graphQL/Schema.js';

const bootstrap = async (app, express) => {
    app.use(helmet());
    app.use(cors());
    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 100, 
        message: "Too many requests from this IP, please try again later.",
        headers: true
    });
    app.use(limiter);
    // app.use('/uploads', express.static(path.resolve('./src/uploads')));
    app.use(express.json());
    
    app.use('/auth', authRouter);
    app.use('/user', userRouter);
    app.use('/company', companyRouter);
    app.use('/job', jobRouter); 


    app.use("/graphql", asyncHandler(isAuthenticated), isAuthorized(roles.admin), createHandler({ schema }));

    app.use('*', (req, res) => {
        return res.status(404).json({ message: 'Route not found' });
    });

    // global error handling 
    app.use(globalHandler);
}

export default bootstrap;
