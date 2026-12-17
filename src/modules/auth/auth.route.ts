import {Router} from "express";
import {loginController} from "./auth.controller";

const router = Router();

router.post('/signup', loginController.createUser);
router.post('/login', loginController.login);
router.post('/refresh-token', loginController.generateToken);

export default router;