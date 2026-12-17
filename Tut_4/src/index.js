import express from "express"
import crypto from "crypto";
import { redis } from "./config/redisConfig.js"
import { BANNER_KEY } from "./constants.js"
const app = express()
app.use(express.json())

function otpKey(phone){
    return `otp:${phone}`
}

const generateOTPWithZeros = () => {
  return crypto.randomInt(1000, 1000000).toString().padStart(6, "0");
};

app.get("/redis" , async (req,res)=>{
    const reply = await redis.ping()
    res.json({redis:reply})
})

app.post("/otp", async(req , res)=>{
    const {phone} = req.body;
    const otp = generateOTPWithZeros()

    await redis.set(otpKey(phone), otp , 'EX', 30) // OTP valid for 30 seconds {'EX': expiryIn , 60: time in seconds}
    res.json({
        message:"OTP Sent",
        otp
    }) // in real application send otp via SMS or whatsapp or mail
})

app.post("/otp/verify", async(req , res)=>{
    const {phone,otp} = req.body
    const savedOTP = await redis.get(otpKey(phone))

    if(!savedOTP){
        return res.status(400).json({message: 'OTP expired or not found'})
    }

    if(savedOTP !== otp){
        return res.status(400).json({message: 'Invalid OTP'})
    }

    /*
        verify user and allow to use application
    */

    await redis.del(otpKey((phone)))
    res.json({message:"OTP verified sucessfully"})
})

app.get('/otp/:phone/ttl',async(req , res)=>{
    const ttl = await redis.ttl(otpKey(req.params?.phone))
    res.json({time_left : ttl})
})



app.listen(3000,()=>{
    console.log(`Server listening on 3000`);
})
