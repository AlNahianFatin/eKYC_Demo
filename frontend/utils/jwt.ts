import config from "@/config";
import type { Gender } from "@/types/PersonalInformation.type";
import jwt, { type JwtPayload } from "jsonwebtoken";

export interface AccessTokenPayload extends JwtPayload {
  applicationId: string;
  contactNumber: string;
  gender?: Gender
}

type TokenResult =
  | {
    success: true;
    data: AccessTokenPayload;
  }
  | {
    success: false;
    error: string;
  };

function isAccessTokenPayload(
  payload: string | JwtPayload | null,
): payload is AccessTokenPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    typeof payload.applicationId === "string" &&
    typeof payload.contactNumber === "string"
  );
}

export function verifyToken(
  token: string,
  secret?: string,
): TokenResult {
  if (!token) {
    return {
      success: false,
      error: "Access token is missing.",
    };
  }

  const accessSecret = secret ?? config.jwt_access_secret;

  if (!accessSecret) {
    return {
      success: false,
      error: "JWT_ACCESS_SECRET is not configured.",
    };
  }

  try {
    const verifiedToken = jwt.verify(token, accessSecret);

    if (!isAccessTokenPayload(verifiedToken)) {
      return {
        success: false,
        error: "Invalid access token payload.",
      };
    }

    return {
      success: true,
      data: verifiedToken,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Access token verification failed.",
    };
  }
}

export async function decodeToken(token: string): Promise<TokenResult> {
  try {
    const verify = await verifyToken(token);

    if (!verify.success)
      return {
        success: false,
        error: "Invalid token.",
      };

    const decodedToken = jwt.decode(token);

    if (!isAccessTokenPayload(decodedToken)) {
      return {
        success: false,
        error: "Invalid token payload.",
      };
    }

    return {
      success: true,
      data: decodedToken,
    };
  } catch (error: unknown) {
    console.error("Token decoding failed:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Access token decoding failed.",
    };
  }
}