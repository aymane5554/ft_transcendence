import express, { type Router } from "express";
import getNotifCount from "../controllers/getNotifCount";
import getNotifications from "../controllers/getNotifications";
import markAsRead from "../controllers/makeNotifRead";
import BroadcastNotif, {
  BroadcastCreation,
} from "../controllers/brodcastNotif";
import AuthMiddleware from "../middleware/AuthMiddleware";

const NotifRouter: Router = express.Router();

NotifRouter.get("/", AuthMiddleware, getNotifications); //get all the notifications
NotifRouter.get("/count-unread", AuthMiddleware, getNotifCount); //count unread notifications
NotifRouter.patch("/read", AuthMiddleware, markAsRead); //make all the notifications read
NotifRouter.post("/internal/broadcast", BroadcastNotif);
NotifRouter.post("/internal/broadcast/new_listed_product", BroadcastCreation);

export default NotifRouter;
