import express, { type Router } from "express";

const NotifRouter: Router = express.Router();

NotifRouter.get("/"); //get all the notifications
NotifRouter.get("/count-unread"); //count unread notifications
NotifRouter.patch("/read"); //make all the notifications read

export default NotifRouter;
