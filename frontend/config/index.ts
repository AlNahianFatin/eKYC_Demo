import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") }); //cwd - current working directory (project root directory)

export enum NodeEnvTypes {
  DEVELOPMENT = "DEVELOPMENT",
  PRODUCTION = "PRODUCTION",
}

const currentNodeEnv = process.env.NODE_ENV?.toUpperCase();

export default {
  port: Number(process.env.PORT) || 5000,
  node_env:
    currentNodeEnv === NodeEnvTypes.DEVELOPMENT
      ? NodeEnvTypes.DEVELOPMENT
      : NodeEnvTypes.PRODUCTION,
  mock_project: process.env.MOCK_PROJECT === "true",

  backend_url: process.env.BACKEND_URL,

  liveliness_secret: process.env.LIVELINESS_SECRET,

  jwt_access_secret: process.env.JWT_ACCESS_SECRET,
  jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};
