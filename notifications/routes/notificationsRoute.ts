import express, { type Router } from "express";
import getNotifCount from "../controllers/getNotifCount.ts";
import getNotifications from "../controllers/getNotifications.ts";
import markAsRead from "../controllers/makeNotifRead.ts";
import BroadcastNotif from "../controllers/brodcastNotif.ts";
import AuthMiddleware from "../middleware/AuthMiddleware.ts";

const NotifRouter: Router = express.Router();

NotifRouter.get("/", AuthMiddleware, getNotifications); //get all the notifications
NotifRouter.get("/count-unread", AuthMiddleware, getNotifCount); //count unread notifications
NotifRouter.patch("/read", AuthMiddleware, markAsRead); //make all the notifications read
NotifRouter.post("/internal/broadcast", AuthMiddleware, BroadcastNotif);

export default NotifRouter;
