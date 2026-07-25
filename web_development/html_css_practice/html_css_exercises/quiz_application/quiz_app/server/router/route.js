import { Router } from "express";
const router = Router();
import * as controller from '../controller/controlers.js';

router.route('/questions')
    .get(controller.getQuestion)
    .post(controller.insertQuestion)
    .delete(controller.delectQuestion)

router.route('/result')
    .get(controller.getResult)
    .post(controller.storeResult)
    .delete(controller.dropResult)
export default router;


