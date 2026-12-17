import {Router} from "express";
import {userController} from "./user.controller";
import auth from "../../middleware/auth";
import {USER_ROLE}  from "../../type";

const router = Router();

router.post('/signup', userController.createUser);

router.get('/', auth(USER_ROLE.ATTENDEE, USER_ROLE.ORGANIZER), userController.getAllUser);
router.get('/:id', userController.getSingleUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

export default router;