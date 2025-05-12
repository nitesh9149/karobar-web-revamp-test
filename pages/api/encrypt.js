const { SignJWT } = require("jose");
const { createSecretKey } = require("crypto");

const SECRET_KEY = "test@1101";
const secretKey = createSecretKey(SECRET_KEY, "utf-8");

async function generateToken(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({
      alg: "HS256",
    })
    .setExpirationTime("30day")
    .sign(secretKey);
}

function isAppLockRoute(req) {
  const [url] = req.headers.referer.split("?");
  const route = url.split("/").at(-1);
  return route === "lock";
}

async function EncryptHandler(req, res) {
  try {
    if (req.method === "POST") {
      const body = req.body;
      const appLockRoute = isAppLockRoute(req);

      let token;

      if (appLockRoute) {
        const { pin, identifier } = body;

        if (!pin || !identifier) {
          return res.status(400).json({ message: "Missing Required Fields" });
        }

        token = await generateToken({ pin, identifier });
      } else {
        const { unlocked } = req.body;

        // handles empty values i.e. null and undefined
        if (unlocked == null) {
          return res.status(400).json({ message: "Missing Required Fields" });
        }

        token = await generateToken({ unlocked });
      }

      return res.status(200).json({ encrypted: token });
    }

    return res.status(405);
  } catch (error) {
    console.log({ error });
  }
}

export default EncryptHandler;
