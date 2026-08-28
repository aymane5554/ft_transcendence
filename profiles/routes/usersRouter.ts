import express, {
  Router,
  type Express,
  type Response,
  type Request,
} from "express";

export const usersRouter: Router = express.Router();

usersRouter.get("/:id", (req: Request, res: Response) => {
  console.log("user id: ", req.params.id);
});

//adding middleware for authorization and authentication
//own profile (getting id from jwt)
usersRouter.get("/", )

//update own profile
usersRouter.patch("/", )
