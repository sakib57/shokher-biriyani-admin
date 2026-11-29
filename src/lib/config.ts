import dotenv from "dotenv";
import path from "path";

// dotenv.config({ path: path.join((process.cwd(), ".env")) });
dotenv.config({ path: path.join(process.cwd(), ".env") });

const config = {
  node_env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3001,
  api_url: process.env.API_URL,
  img_provider: process.env.NEXT_PUBLIC_IMG_PROVIDER,
  mime_type: process.env.NEXT_PUBLIC_MIME_TYPE,
};

export default config;
