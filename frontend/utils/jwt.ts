// "use server";

// import jwt, { type JwtPayload } from "jsonwebtoken";

// export async function verifyToken(token: string, secret: string) {
//   try {
//     const verifiedToken = jwt.verify(token, secret);

//     return {
//       success: true,
//       data: verifiedToken,
//     };
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//   } catch (error: any) {
//     console.log("Token verification failed: ", error);
//     return {
//       success: false,
//       error: error.message,
//     };
//   }
// }

// export async function decodeToken(token: string) {
//   try {
//     const decodedToken = jwt.decode(token) as JwtPayload | null;

//     if (!decodedToken) {
//       return {
//         success: false,
//         error: "Invalid token",
//       };
//     }

//     return {
//       success: true,
//       data: decodedToken,
//     };
//   } catch (error: any) {
//     // eslint-disable-next-line @typescript-eslint/no-explicit-any
//     return {
//       success: false,
//       error: error.message,
//     };
//   }
// }

"use server";

import jwt, { type JwtPayload } from "jsonwebtoken";

type TokenResult =
  | {
      success: true;
      data: string | JwtPayload;
    }
  | {
      success: false;
      error: string;
    };

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unknown token error occurred.";
}

export async function verifyToken(
  token: string,
  secret: string,
): Promise<TokenResult> {
  try {
    if (!token || !secret) {
      return {
        success: false,
        error: "Token and secret are required.",
      };
    }

    const verifiedToken = jwt.verify(token, secret);

    return {
      success: true,
      data: verifiedToken,
    };
  } catch (error: unknown) {
    console.error("Token verification failed:", error);

    return {
      success: false,
      error: getErrorMessage(error),
    };
  }
}

export async function decodeToken(token: string): Promise<TokenResult> {
  try {
    if (!token) {
      return {
        success: false,
        error: "Token is required.",
      };
    }

    const decodedToken = jwt.decode(token);

    if (!decodedToken) {
      return {
        success: false,
        error: "Invalid token.",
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
      error: getErrorMessage(error),
    };
  }
}
