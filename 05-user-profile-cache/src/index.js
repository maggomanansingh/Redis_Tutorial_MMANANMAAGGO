import express from "express"

import { redis } from "./config/redisConfig.js"

const app = express()
app.use(express.json())

app.get("/redis" , async (req,res)=>{
    const reply = await redis.ping()
    res.json({redis:reply})
})

// set use karne se hum data ko string mein store kra rahe hai and uss mein data ko update nahi kar sakte 
// sirf stored data ko delete kar ke then only new value update hoga 
app.post("/user/:id/json" , async (req , res)=>{
    await redis.set(`user:${req.params.id}:json`,JSON.stringify(req.body))
    res.json({savedAs:"json"})
})

app.get("/user/:id/json",async (req , res)=>{
    const json = await redis.get(`user:${req.params.id}:json`)
    const parsedJson = JSON.parse(json)
    res.json({data:parsedJson})
})

// hset use karne se hum directly object store kara rahe hai usse update karna easy hai 
app.post("/user/:id/hash" , async (req , res)=>{
    await redis.hset(`user:${req.params.id}:json`,req.body)
    res.json({savedAs:"hash"})
})

app.get("/user/:id/hash" , async (req , res)=>{
    const data = await redis.hgetall(`user:${req.params.id}:json`)
    res.json({data})
})

app.listen(3000,()=>{
    console.log(`Server listening on 3000`);
})