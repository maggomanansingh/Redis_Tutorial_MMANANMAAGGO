import express from "express"

import { redis } from "./config/redisConfig.js"
import { QUEUE_KEY } from "./constants.js"
const app = express()
app.use(express.json())

app.get("/redis" , async (req,res)=>{
    const reply = await redis.ping()
    res.json({redis:reply})
})
/*
ya hum queue operations perform karenge and push aur pop dono side se ho sakta hai lef or Right
lpush and lpop
rpop rpush
*/
app.post('/emails', async(req , res)=>{
    const job = {
        to: req.body.to,
        subject: req.body.subject || 'No Subject',
        body: req.body.body || 'No Body',
        createdAt: new Date().toISOString()
    }

    await redis.lpush(QUEUE_KEY,JSON.stringify(job))
    res.json({queued:true, job})
})

app.get('/emails/process-one', async(req , res)=>{
    const rawjob = await redis.rpop(QUEUE_KEY)
    if(!rawjob){
        return res.status(400).json({message:"No job in queue"})
    }
    const job = JSON.parse(rawjob)
    // Simulate email sending
    res.json({message:"Email sent",job})
})

app.listen(3000,()=>{
    console.log(`Server listening on 3000`);
})