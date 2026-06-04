// for finding user id from token.js

import jwt from "jsonwebtoken";

const isAuth = (req, res, next) => {
  try {
    const { token } = req.cookies;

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
