import "dotenv/config"
import express from "express";
import cors from "cors";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";


const app = express()
const PORT = 3003

app.use(cors())

app.use(express.json())


app.get("/", (req, res) => res.send("Hello, world!"));

app.get("/porducts", async (req, res) => {

    function filter(sort)
    {
        if (sort === 'Price asc')
            return ({ppm_price: "asc"})
        else if (sort === 'Price desc')
            return ({ppm_price: "desc"})
        else if (sort === 'Dist asc')
            return ({})
        else if  (sort === 'Dist des')
            return ({})
        return {pr_id: "asc"}
    }

    const rawData = req.query ?? {};

    const search = String(rawData.search ?? "").trim();
    const where = {
        products : 
        {
            name: {contains: search, mode: "insensitive"},
        }
    }
    const medicamentsPerPage = 3;

    const totalMedicaments = await prisma.listed_products.count({where})
    const totalPages = Math.ceil(totalMedicaments / medicamentsPerPage)

    const page = Number(rawData.curr_page) ?? 1;
    const results = await prisma.listed_products.findMany({
        where,
        skip: (page - 1) * medicamentsPerPage,
        take: medicamentsPerPage,
        orderBy: filter(rawData.Sort)
        
    })

})

app.listen(PORT, () =>{
    console.log(`listening in port : ${PORT}`)
})