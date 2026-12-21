import dotenv from "dotenv";
import path from "node:path";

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
  port: Number(process.env.PORT) || 5000,
  node_env:
    currentNodeEnv === NodeEnvTypes.DEVELOPMENT
      ? NodeEnvTypes.DEVELOPMENT
      : NodeEnvTypes.PRODUCTION,
  app_url: process.env.APP_URL,
  mock_project: process.env.MOCK_PROJECT === "true",

  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,

  jwt_access_secret: process.env.JWT_ACCESS_SECRET || "fdferMJH^4fcGr33(7^&9s",
  jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN || "1d",
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET || "fdjI444%$^8BFddV#3tj",
  jwt_refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS || 10,

  government_api_url: process.env.GOVERNMENT_API_URL,
  government_mock_api_key: process.env.GOVERNMENT_MOCK_API_KEY,

  liveliness_secret: process.env.LIVELINESS_SECRET,

  face_recognition_python: process.env.FACE_RECOGNITION_PYTHON,
  face_recognition_sdk_path: process.env.FACE_RECOGNITION_SDK_PATH,
  face_match_threshold: Number(process.env.FACE_MATCH_THRESHOLD),
  government_photo_allowed_hosts: process.env.GOVERNMENT_PHOTO_ALLOWED_HOSTS,

  tester_admin_name: process.env.TESTER_ADMIN_NAME,
  tester_admin_email: process.env.TESTER_ADMIN_EMAIL,
  tester_admin_password: process.env.TESTER_ADMIN_PASSWORD,
};
