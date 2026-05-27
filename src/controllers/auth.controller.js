import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../model/user.model.js';
import config from '../config/config.js'; // 👈 missing import fixed
import sessionModel from '../model/session.model.js';
import sendEmail from '../service/email.js'
import {generateOTP , getOTPHtml} from '../utils/utils.js'
import otpModel from '../model/otp.model.js'



export async function register(req, res) {
    const { username, email, password } = req.body;

    const isUserAlreadyExists = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (isUserAlreadyExists) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = crypto
        .createHash('sha256')
        .update(password)
        .digest('hex');

    const user = await User.create({
        username,
        email,
        password: hashedPassword
    });

    const otp = generateOTP()
    const html = getOTPHtml(otp)

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex")

    await otpModel.create({
        email,
        user: user._id,
        otpHash
    })

    


    await sendEmail(email, "OTP Verified", `Your OTP code is ${otp}`, html)




    return res.status(201).json({
        message: 'User registered successfully',
        user :{
            username:user.username,
            email:user.email,
            verified:user.verified

        }
    });
}

export async function login(req, res) {
    const {  email, password } = req.body;

    const user = await User.findOne({
        email
    });


    if(!user){
        return res.status(401).json({message:"User not Found Please Create Account."})
    }

    if(!user.verified){
        return res.status(401).json({message:"Email not Verified"})

    }


    const hashedPassword = crypto
        .createHash('sha256')
        .update(password)
        .digest('hex');


    const isPasswordValid = hashedPassword === user.password


    if(!isPasswordValid){
        return res.status(401).json({message:"Invalid email or password"})

    }

         const refreshToken = jwt.sign({
        userId: user._id
    },
        config.JWT_SECRET_KEY,
        { expiresIn: '7d' }
    );


     const refreshTokenHash =  crypto
        .createHash('sha256')
        .update(refreshToken)
        .digest('hex');






  const session = await sessionModel.create({
    user: user._id,
    refreshTokenHash,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
});

   const accesstoken = jwt.sign({
        userId: user._id,
        sessionId: session._id

    },
        config.JWT_SECRET_KEY,
        { expiresIn: '15m' }
    );


     res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 3600
    })


    res.status(200).json({message: "Login Succesfully",
        user: {
            username: user.username,
            email: user.email
        },
        accesstoken
    })

    


   

}


export async function getMe(req, res) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Token not found" });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET_KEY);

    const user = await User.findById(decoded.userId);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
        message: "User fetched successfully",
        user
    });
}


export async function refreshToken(req, res) {
    const refreshToken = req.cookies.refreshToken
    if (!refreshToken) {
        return res.status(401).json({ message: "Token is not Founds" })
    }
    

      const refreshTokenHash =  crypto
        .createHash('sha256')
        .update(refreshToken)
        .digest('hex');

        const sessions = await sessionModel.findOne({
            refreshTokenHash,
            revoke:false
        })

              if(!sessions){
         return res.status(400).json("Invalid Refresh Token")
    }


    const decoded = jwt.verify(refreshToken, config.JWT_SECRET_KEY)

    const user = await User.findById(decoded.userId)

    const accessToken = jwt.sign({
        userId: decoded.userId
    }, config.JWT_SECRET_KEY, {
        expiresIn: "15m"
    })

    const newRefreshToken = jwt.sign({
        userId: decoded.userId
    }, config.JWT_SECRET_KEY, {
        expiresIn: "7d"
    })

       const newrefreshTokenHash =  crypto
        .createHash('sha256')
        .update(newRefreshToken)
        .digest('hex');


        sessions.refreshTokenHash = newrefreshTokenHash
        await  sessions.save()
        res.cookie('newRefreshToken', newRefreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 3600
    })


    res.status(200).json({ message: 'Access token is generated successfully', accessToken })
}


export async function logout(req, res) {

        const refreshToken = req.cookies.refreshToken


    if(!refreshToken){
       return res.status(400).json("refresh token not found")
    }


            const refreshTokenHash =  crypto
        .createHash('sha256')
        .update(refreshToken)
        .digest('hex');

        const sessions = await sessionModel.findOne({
            refreshTokenHash,
            revoke:false
        })

          if(!sessions){
         return res.status(400).json("Invalid Refresh Token")
    }

    sessions.revoke = true;

    await sessions.save()

    res.clearCookie(refreshToken)

    res.status(201).json({
        meassage:"Logout Succesfully"
    })
}



export async function logoutAll(req, res) {

        const refreshToken = req.cookies.refreshToken


    if(!refreshToken){
       return res.status(400).json("refresh token not found")
    }

    const decoded = jwt.verify(refreshToken, config.JWT_SECRET_KEY)


     
   await sessions.updateMany({
    user: decoded._id,
    revoke: false
   }, {
    revoke: true
   })

   res.clearCookie(refreshToken)

//    await sessions.save()

   res.status(201).json({
    message: "Logged Out from all devices succesfuly"
   })

         

    
}


export async function verifyEmail(req, res) {
    const {otp, email} = req.body
    

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex")

    const otpDoc = await otpModel.findOne({
        email,
        otpHash 
    })

    if(!otpDoc){
        return res.status(400).json({
            message: "Invalid OTP"
        })
    }


    const user = await User.findByIdAndUpdate(otpDoc.user, {
     verified:true
    }) 

    await otpModel.deleteMany({
        user: otpDoc.user

    })

    res.status(200).json({
        message: "Email verified Succesfully",
        user 
    })
}





