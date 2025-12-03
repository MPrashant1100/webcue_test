// JWT Login &  Refresh 

const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const redis = require("./redis")
const db = require("./db")

// login 
async function login( req, res ) {
    const { email, password } = req.body

    const user = (await db.query(
        "select * from users where email=$1", [email]
    )).rows[0]

    if (!user) return res.status(401),json({
        msg : "invalid"
    })

    const ok = await bcrypt.compare(password, user.passwordhash )
    if (!ok) return res.status(401).json({
        msg: "invalid"
    })

    const access = jwt.sign({
        id: user.id, 
        role: user.role
    }, process.env.JWT_SECRET, {expiresIn: "15m"})

    const refresh = jwt.sign({ id: user.id}, process.env.JWT_REFRESH, {expiresIn: "7d"})

    await redis.set(refresh, "valid")

    res.json({
        access,
        refresh
    })
}


async function refreshToken(req, res) {
    const { refresh } = req.body

    const exists = await redis.get(refresh)
    if (!exists) return res.status(401).json({
        msg: "bad token"
    })

    try {
        const data = jwt.verify(refresh, process.env.JWT_REFRESH)

        await redis.del(refresh)

        const newA = jwt.sign({ id: data.id }, process.env.JWT_SECRET, {expiresIn: "15m"})
        const newR = jwt.sign({ id: data.id }, process.env.JWT_REFRESH, {expiresIn: "7d"})

        await redis.set(newR, "valid")
        res.json({
            access: newA,
            refresh: newR
        })
    } catch (e) {
        return res.status(401).json({msg: "expired"})
    }
}

module.exports = { login, refreshToken}