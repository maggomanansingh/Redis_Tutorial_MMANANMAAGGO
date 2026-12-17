import express from "express"
import Redis from "ioredis"
import mongoose from "mongoose"

const app = express()
app.use(express.json())

// creating redis client
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

app.get("/redis", async (req,res)=>{
    const reply = await redis.ping();
    res.json({redis: reply})
})

app.get("/mongo", async (req,res)=>{
    const url = process.env.MONGO_URL || 'mongodb://localhost:27017/redis_tutorial'
    if(mongoose.connection.readyState === 0){
        await mongoose.connect(url)
    }

    res.json({mongo: "connectd", database: mongoose.connection.name})
})

app.listen(3000, ()=>{
    console.log(`server running on port 3000`)
})