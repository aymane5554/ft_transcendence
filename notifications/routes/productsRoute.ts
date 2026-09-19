import express, { type Router } from "express";

const prodRouter: Router = express.Router();

prodRouter.post("/:prId/watch"); //subscribe a logged in user to a product
prodRouter.delete("/:prId/watch"); // unsubscribe
prodRouter.get("/:prId/watch"); // get the subscribtion status
export default prodRouter;
