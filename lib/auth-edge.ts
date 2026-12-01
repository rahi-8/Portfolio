import { jwtVerify } from "jose";

export async function verifyToken(token: string) {
  try {
    const secret = process.env.JWT_SECRET;

    if (!secret) return null;

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== "admin") return null;

    return payload;
  } catch {
    return null;
  }
}