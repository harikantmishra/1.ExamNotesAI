// for finding user id from token.js

import jwt from "jsonwebtoken";

const getAccessToken = (req) => {
  const cookieToken = req.cookies?.token;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }

  return null;
};

const isAuth = (req, res, next) => {
  try {
    const token = getAccessToken(req);

    if (!token) return res.status(401).json({ message: "Token is not found" });

    const verifytoken = jwt.verify(token, process.env.JWT_SECRET);

    if (!verifytoken)
      return res.status(401).json({ message: "User doesn't have valid token" });

    req.userId = verifytoken.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: `isAuth error ${error}` });
  }
};

export default isAuth;
