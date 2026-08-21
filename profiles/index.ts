
import express, {type Express, type Request, type Response} from 'express';

const app: Express = express();

app.get("/lol", (req: Request, res: Response) => {
    res.send("waa l3zwa shrawi");
});

app.listen(4000);