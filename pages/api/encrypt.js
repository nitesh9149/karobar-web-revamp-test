const { SignJWT } = require("jose");
const { createSecretKey } = require("crypto");

const SECRET_KEY = "test@1101";
const secretKey = createSecretKey(SECRET_KEY, "utf-8");

async function EncryptHandler(req, res) {
  if (req.method === "POST") {
    const body = req.body;
    const encrypted = await new SignJWT(body)
      .setProtectedHeader({
        alg: "HS256",
      })
      .setExpirationTime("30day")
      .sign(secretKey);
    return res.status(200).json({ encrypted });
  }
}

export default EncryptHandler;
