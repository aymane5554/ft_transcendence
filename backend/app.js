const express = require("express")
const app = express()
app.get("/", (req, res) => res.send("Hello, world!"))

const PORT = process.env.PORT || 3040;

app.listen(PORT,(error) =>{
    if (error)
    {
        throw error
    }
    console.log(`My first Express app -listning on port ${PORT}!`)
})
