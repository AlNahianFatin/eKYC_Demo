import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") }); //cwd - current working directory (project root directory)

export enum NodeEnvTypes {
  DEVELOPMENT = "DEVELOPMENT",
  PRODUCTION = "PRODUCTION",
}

const currentNodeEnv = process.env.NODE_ENV?.toUpperCase();

export default {
  local_database_url: process.env.LOCAL_DATABASE_URL,
  turso_database_url: process.env.TURSO_DATABASE_URL,
  turso_auth_token: process.env.TURSO_AUTH_TOKEN,
  port: Number(process.env.PORT) || 3000,
  node_env:
    currentNodeEnv === NodeEnvTypes.PRODUCTION
      ? NodeEnvTypes.PRODUCTION
      : NodeEnvTypes.DEVELOPMENT,
  app_url: process.env.APP_URL,
  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,
  // bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  // jwt_access_secret: process.env.JWT_ACCESS_SECRET,
  // jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || '1d',
  // jwt_refresh_secret: process.env.JWT_REFRESH_SECRET,
  // jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  // stripe_product_price_id: process.env.STRIPE_PRODUCT_PRICE_ID,
  // stripe_secret_key: process.env.STRIPE_SECRET_KEY,
  // stripe_webhook_secret: process.env.STRIPE_WEBHOOK_SECRET,
};
