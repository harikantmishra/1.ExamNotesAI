import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name :{
        type:String,
        required : true,
    },
    email: {
        type : String ,
        unique: true,
        required :true,
    },
    credits: {
        type:Number,
        default : 50,
        min :0,
    },
    isCreditAvailable : {
        type:Boolean ,
        default:true,
    },
    notes : {    // it is for storing history of notes .User can generate many notes so we add them in array
        type:[mongoose.Schema.Types.ObjectId],
        ref : "Notes",
        default :[]
    },
    processedStripeSessions: {
        type: [String],
        default: [],
    },
    refreshTokens: {
        type: [String],
        default: [],
    }

},{timestamps:true})


const UserModel = mongoose.model("UserModel",UserSchema)

export default UserModel