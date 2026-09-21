import express, { type Router } from "express";
import SubscribeUser from "../controllers/productSubscribe.ts";
import UnsubscribeUser from "../controllers/productUnsubscribe.ts";
import SubscribtionState from "../controllers/subscriptionState.ts";

const prodRouter: Router = express.Router();

prodRouter.post("/:prId/watch", SubscribeUser); //subscribe a logged in user to a product
prodRouter.delete("/:prId/watch", UnsubscribeUser); // unsubscribe
prodRouter.get("/:prId/watch", SubscribtionState); // get the subscribtion status
export default prodRouter;
