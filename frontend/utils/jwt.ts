// import jwt, { type JwtPayload } from "jsonwebtoken";
// import { redirect } from "next/navigation";

// export interface AccessTokenPayload extends JwtPayload {
//   applicationId: string;
//   contactNumber: string;
// }

// type TokenResult =
//   | {
//       success: true;
//       data: AccessTokenPayload;
//     }
//   | {
//       success: false;
//       error: string;
//     };

// function getErrorMessage(error: unknown): string {
//   return error instanceof Error
//     ? error.message
//     : "An unknown token error occurred.";
// }

// function isAccessTokenPayload(
//   payload: string | JwtPayload | null,
// ): payload is AccessTokenPayload {
//   return (
//     typeof payload === "object" &&
//     payload !== null &&
//     typeof payload.applicationId === "string" &&
//     typeof payload.contactNumber === "string"
//   );
// }

// export async function verifyToken(token: string, secret = process.env.JWT_ACCESS_SECRET as string): Promise<TokenResult> {
//   try {
//     if (!token) {
//       redirect(
//         "/create-account?notice=Please%20complete%20the%20account%20opening%20process%20step%20by%20step",
//       );
//     }

//     const accessSecret = process.env.JWT_ACCESS_SECRET;

//     if (!accessSecret) {
//       redirect(
//         "/create-account?notice=JWT_ACCESS_SECRET%20is%20missing%20from%20the%20environment%20variable.%20Please%20contact%20the%20authority%20and%20try%20again%20later",
//       );
//     }

//     const verifiedToken = jwt.verify(token, accessSecret);

//     if (!isAccessTokenPayload(verifiedToken)) {
//       redirect(
//         "/create-account?notice=Invalid%20token.%20Please%20start%20start%20the%20account%20opening%20process%20from%20the%20beginning",
//       );
//     }

//     return {
//       success: true,
//       data: verifiedToken,
//     };
//   } catch (error: unknown) {
//     console.error("Token verification failed:", error);

//     return {
//       success: false,
//       error: getErrorMessage(error),
//     };
//   }
// }

// export async function decodeToken(token: string): Promise<TokenResult> {
//   try {
//     const verify = await verifyToken(token);

//     if (!verify.success)
//       return {
//         success: false,
//         error: "Invalid token.",
//       };

//     const decodedToken = jwt.decode(token);

//     if (!isAccessTokenPayload(decodedToken)) {
//       return {
//         success: false,
//         error: "Invalid token payload.",
//       };
//     }

//     return {
//       success: true,
//       data: decodedToken,
//     };
//   } catch (error: unknown) {
//     console.error("Token decoding failed:", error);

//     return {
//       success: false,
//       error: getErrorMessage(error),
//     };
//   }
// }





import jwt, { type JwtPayload } from "jsonwebtoken";

export interface AccessTokenPayload extends JwtPayload {
  applicationId: string;
  contactNumber: string;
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

  const accessSecret = secret ?? process.env.JWT_ACCESS_SECRET;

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