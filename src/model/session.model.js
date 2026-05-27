import mongoose from 'mongoose'


const sessionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"User is required"]
    },
    refreshTokenHash: {
        type:String,
        require: [true, "Refresh Token is Required"]
    },
    ip: {
        type:String,
        require: [true, "IP Address is Required"]
    },
    userAgent: {
        type:String,
        require: [true, "UserAgent is Required"]
    },
    revoke:{
        type:Boolean,
        default:false,
        

    }    




}, {timestamps: true})




const sessionModel = mongoose.model("sessions", sessionSchema)


export default sessionModel