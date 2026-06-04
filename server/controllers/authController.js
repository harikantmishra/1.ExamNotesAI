import UserModel from "../models/user.model.js"
import { getToken, getRefreshToken, verifyRefreshToken } from "../utils/token.js"

export const googleAuth = async (req,res) => {

    try {
        const {name, email} = req.body
        let user = await UserModel.findOne({email})
        if(!user){
            user = await UserModel.create({
                name,email
            })
        }
        let accessToken = await getToken(user._id)
        let refreshToken = await getRefreshToken(user._id)
        
        // Store refresh token in database
        user.refreshTokens.push(refreshToken)
        await user.save()
        
        res.cookie("token", accessToken, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            path:"/",
            maxAge: 15 * 60 * 1000 // 15 minutes
        })
        
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
                 path:"/",
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
        
        return res.status(200).json(user)
    }
    catch(error){
         return res.status(500).json({message:`googleSignup Error ${error}`})
    }
}

export const refreshAccessToken = async (req, res) => {
    try {
        const { refreshToken } = req.cookies
        
        if (!refreshToken) {
            return res.status(401).json({message: "Refresh token not found"})
        }
        
        const decoded = verifyRefreshToken(refreshToken)
        if (!decoded) {
            return res.status(401).json({message: "Invalid or expired refresh token"})
        }
        
        const user = await UserModel.findById(decoded.userId)
        if (!user || !user.refreshTokens.includes(refreshToken)) {
            return res.status(401).json({message: "Refresh token not found in database"})
        }
        
        const newAccessToken = await getToken(user._id)
        
        res.cookie("token", newAccessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 15 * 60 * 1000 // 15 minutes
        })
        
        return res.status(200).json({message: "Access token refreshed", accessToken: newAccessToken})
    }
    catch(error) {
        return res.status(500).json({message: `Refresh token error: ${error}`})
    }
}

export const logout = async (req,res) => {
    try {
        const { refreshToken } = req.cookies
        const userId = req.userId // from isAuth middleware
        
        // Remove refresh token from database
        if (userId && refreshToken) {
            await UserModel.findByIdAndUpdate(
                userId,
                { $pull: { refreshTokens: refreshToken } },
                { new: true }
            )
        }
        
        res.clearCookie("token", {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
        })
        
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
        })
        
        return res.status(200).json({message: "Logout Successfully"})
    }
    catch(error) {
        return res.status(500).json({message: `Logout Error ${error}`})
    }
}
