import jwt from "jsonwebtoken"

export const getToken = async (userId) => {
    try {
        const accessToken = jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: "7d"})
        return accessToken
    }
    catch(error){
        console.log(error);
    }
}
