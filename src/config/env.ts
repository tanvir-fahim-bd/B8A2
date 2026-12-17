import dotenv from "dotenv";
import path from "path";

dotenv.config({ 
    path: path.join(process.cwd(), '.env') 
});

const configurations = {
    port: process.env.PORT,
    connection_string: process.env.DATABASE_URL as string,
    JWT_SECRET: process.env.JWT_SECRET as string,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET as string,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN as string
};

export default configurations;