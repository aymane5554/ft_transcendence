import "dotenv/config"
import express from "express";
import cors from "cors";
import { prisma } from "../lib/prisma.js";


const app = express()
const PORT = 3003

app.use(cors())

app.use(express.json())


app.get("/", (req, res) => res.send("Hello, world!"));


app.listen(PORT, () =>{
    console.log(`listening in port : ${PORT}`)
})