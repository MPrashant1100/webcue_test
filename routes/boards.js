const router = require("express").Router()
const db =  require("../db")

//create board 
router.post("/", async (req, res) => {
    const { title } = req.body
    const userId = req.user?.id || 1
    const q = await db.query(
        "insert into board(title, ownerid values($1,$2) returning *",
        [title, userId]
    )
    res.json(q.rows[0])
})


// list boards
router.get("/", async (req, res) => {
    const q = await db.query(" select * from boards where deletedat is null")
    res.json(q.rows)
})

module.exports = router