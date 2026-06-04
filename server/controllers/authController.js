import UserModel from "../models/user.model.js"
import { getToken } from "../utils/token.js"

const authCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/",
}

const ACCESS_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 days

export const googleAuth = async (req,res) => {

    try {
        const {name, email} = req.body
        let user = await UserModel.findOne({email})
        if(!user){
            user = await UserModel.create({
                name,email
            })
        }
        const accessToken = await getToken(user._id)
        
        res.cookie("token", accessToken, {
            ...authCookieOptions,
            maxAge: ACCESS_TOKEN_MAX_AGE
        })
        
        const userResponse = user.toObject()

        return res.status(200).json({
            ...userResponse,
            accessToken,
        })
    }
    catch(error){
         return res.status(500).json({message:`googleSignup Error ${error}`})
    }
}

export const logout = async (req,res) => {
    try {
        res.clearCookie("token", authCookieOptions)
        
        return res.status(200).json({message: "Logout Successfully"})
    }
    catch(error) {
        return res.status(500).json({message: `Logout Error ${error}`})
    }
}
