import express, {
  Router,
} from "express";
import getUserById from "../controllers/getUserbyId";
import getUser from "../controllers/getUser";
import updateUser from "../controllers/updateUser";
import AuthMiddleware from "../middleware/AuthMiddleware";
import enable2fa from "../controllers/enable2fa";
import updatePassword from "../controllers/upatePassword";
import checkForGoogle from "../controllers/googleSignedIn";
import isUserLoggedin from "../controllers/isUsrLoggedin";

export const usersRouter: Router = express.Router();

usersRouter.get("/public/:id", getUserById);

//adding middleware for authorization and authentication
//own profile (getting id from jwt)
usersRouter.get("/", AuthMiddleware, getUser);
usersRouter.get("/user_available", AuthMiddleware, isUserLoggedin);

//update own profile
usersRouter.patch("/", AuthMiddleware, updateUser);
usersRouter.patch("/2fa", AuthMiddleware, enable2fa);
usersRouter.patch("/change_password", AuthMiddleware, updatePassword);
usersRouter.get("/has_0auth", AuthMiddleware, checkForGoogle);
