import express, {
  Router,
} from "express";
import getUserById from "../controllers/getUserbyId.ts";
import getUser from "../controllers/getUser.ts";
import updateUser from "../controllers/updateUser.ts";
import AuthMiddleware from "../middleware/AuthMiddleware.ts";
import enable2fa from "../controllers/enable2fa.ts";
import updatePassword from "../controllers/upatePassword.ts";
import checkForGoogle from "../controllers/googleSignedIn.ts";

export const usersRouter: Router = express.Router();

usersRouter.get("/:id", getUserById);

//adding middleware for authorization and authentication
//own profile (getting id from jwt)
usersRouter.get("/", AuthMiddleware, getUser);

//update own profile
usersRouter.patch("/", AuthMiddleware, updateUser);
usersRouter.patch("/2fa", AuthMiddleware, enable2fa);
usersRouter.patch("/change_password", AuthMiddleware, updatePassword);
usersRouter.get("/has_0auth", AuthMiddleware, checkForGoogle);
