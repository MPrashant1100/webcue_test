const router = require("express").Router()
const db = require("../db")
const redis = require("../redis")
//const  taskQueue = require("../")

// Rate Limit middleware
router.use(async (req, res, next) => {
    const ip = req.ip
    const key = `rate: ${ip}`

    const count  = await redis.incr(key)
    if(count === 1) {
        await redis.expire(key, 60)
    }

    if(count > 30 ) {
        return res.status(429).json({
            msg: "slow down"
        })
    }
    next()
})

// Post 
router.post("/", async (req, res) => {
    const idemkey = req.headers["idempotency-key"]
    if(!idemkey) return res.status(422).json({
        msg: "missing key"
    })

    const cached = await redis.get("idem:" + idemkey)
    if( cached) return res.json(JSON.parse(cached))

    const { title, columnId, ttl} = req.body 
    
    const q = await db.query(
        "insert into cards (title, columnid) values ($1, $2) returning "
        [title, columnId]
        
       // const cardId = q.rows[0].id
    )
})