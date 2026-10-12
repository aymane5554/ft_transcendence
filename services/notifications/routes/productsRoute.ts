import express, { type Router } from "express";
import SubscribeUser from "../controllers/productSubscribe";
import UnsubscribeUser from "../controllers/productUnsubscribe";
import SubscribtionState from "../controllers/subscriptionState";
import AuthMiddleware from "../middleware/AuthMiddleware";

const prodRouter: Router = express.Router();

prodRouter.post("/:prId/watch", AuthMiddleware, SubscribeUser); //subscribe a logged in user to a product
prodRouter.delete("/:prId/watch", AuthMiddleware, UnsubscribeUser); // unsubscribe
prodRouter.get("/:prId/watch", AuthMiddleware, SubscribtionState); // get the subscribtion status
export default prodRouter;
