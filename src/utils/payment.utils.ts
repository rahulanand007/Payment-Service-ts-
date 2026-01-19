import crypto from "crypto";

export const verifySignature = (body: any, signature: string, secret: string) => {
  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(JSON.stringify(body))
    .digest("hex");
  return generatedSignature === signature;
};

