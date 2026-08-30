import express, {
  Router,
  type Express,
  type Response,
  type Request,
} from "express";
import getUserById from "../controllers/getUserbyId";
import getUser from "../controllers/getUser";
import updateUser from "../controllers/updateUser";

export const usersRouter: Router = express.Router();

usersRouter.get("/:id", getUserById);

//adding middleware for authorization and authentication
//own profile (getting id from jwt)
usersRouter.get("/", getUser);

//update own profile
usersRouter.patch("/", updateUser);
