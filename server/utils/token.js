import jwt from "jsonwebtoken"

export const getToken = async (userId) => {
    try {
        const accessToken = jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: "15m"})
        return accessToken
    }
    catch(error){
        console.log(error);
    }
}

export const getRefreshToken = async (userId) => {
    try {
        const refreshToken = jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: "7d"})
        return refreshToken
    }
    catch(error){
        console.log(error);
    }
}

export const verifyRefreshToken = (token) => {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        return decoded
    }
    catch(error){
        console.log(error);
        return null
    }
}
