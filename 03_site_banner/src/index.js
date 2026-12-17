import express from "express"

import { redis } from "./config/redisConfig.js"
import { BANNER_KEY } from "./constants.js"
const app = express()
app.use(express.json())

app.get("/redis" , async (req,res)=>{
    const reply = await redis.ping()
    res.json({redis:reply})
})

app.post("/banner",async (req,res)=>{
    await redis.set(BANNER_KEY, req.body?.message || "Welcome to our site" )
    res.json({sucess:true})
})

app.get("/banner",async (req , res)=>{
    const data = await redis.get(BANNER_KEY)
    res.json({reply_from_redis: data})
})

app.delete("/banner",async (req , res)=>{
    await redis.del(BANNER_KEY)
    res.json({sucess:true})
})

app.get("/banner/exists",async (req , res)=>{
    const exists = await redis.exists(BANNER_KEY)
    // res.json({reply_from_redis: !!exists}) // '!!' double exclamaition is use to convert in boolean
    res.json({reply_from_redis: exists})
})


app.listen(3000,()=>{
    console.log(`Server listening on 3000`);
})