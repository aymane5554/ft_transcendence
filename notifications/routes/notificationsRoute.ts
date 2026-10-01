import express, { type Router } from "express";
import getNotifCount from "../controllers/getNotifCount.ts";
import getNotifications from "../controllers/getNotifications.ts";
import markAsRead from "../controllers/makeNotifRead.ts";
import BroadcastNotif from "../controllers/brodcastNotif.ts";

const NotifRouter: Router = express.Router();

NotifRouter.get("/", getNotifications); //get all the notifications
NotifRouter.get("/count-unread", getNotifCount); //count unread notifications
NotifRouter.patch("/read", markAsRead); //make all the notifications read
NotifRouter.post("/internal/broadcast", BroadcastNotif);

export default NotifRouter;
