import express, { type Router } from "express";
import SubscribeUser from "../controllers/productSubscribe.ts";
import UnsubscribeUser from "../controllers/productUnsubscribe.ts";
import SubscribtionState from "../controllers/subscriptionState.ts";
import AuthMiddleware from "../middleware/AuthMiddleware.ts";

const prodRouter: Router = express.Router();

prodRouter.post("/:prId/watch", AuthMiddleware, SubscribeUser); //subscribe a logged in user to a product
prodRouter.delete("/:prId/watch", AuthMiddleware, UnsubscribeUser); // unsubscribe
prodRouter.get("/:prId/watch", AuthMiddleware, SubscribtionState); // get the subscribtion status
export default prodRouter;
