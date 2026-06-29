import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
// import mongoSanitize from "express-mongo-sanitize";

export const applySecurityMiddlewares = (app) => {
    // Set security HTTP headers
    app.use(helmet());
    
    const limiter = rateLimit({
        max: 100, // limit each IP to 100 requests per windowMs
        windowMs: 15 * 60 * 1000, // 15 minutes
        message: "Too many requests from this IP, please try again later."
    });
    
    app.use("/api", limiter);
};

