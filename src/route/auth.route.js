import express from 'express';
import * as controller  from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.get('/get-me', controller.getMe);
// GET /api/auth/RefreshToken 

router.get("/refresh-token" ,controller.refreshToken)


/// GEt /api/auth/logout

router.get("/logout" , controller.logout)


/// GET /api/auth/logoutALL

router.get("logoutAll" , controller.logoutAll)


router.get("verifiedEmail", controller.verifyEmail)

export default router;