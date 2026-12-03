import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller.ts';
import { authenticateJWT } from '../middlewares/auth.middleware.ts';
import { validate } from '../middlewares/validate.middleware.ts';
import { confirmPaymentValidator, createPaymentIntentValidator, reservationIdParamValidator } from '../validators/payment.validator.ts';

// /api/payments (US-05). The webhook is separate in app.ts because it needs the
// raw body and must be mounted BEFORE express.json() (otherwise, the Stripe
// signature never matches because the body has already been parsed into an object).
const router = Router();
router.use(authenticateJWT);

router.post('/create-intent', createPaymentIntentValidator, validate, paymentController.createPaymentIntent);
router.post('/confirm', confirmPaymentValidator, validate, paymentController.confirmPayment);
router.get('/receipt/:reservationId', reservationIdParamValidator, validate, paymentController.getReceipt);
router.get('/history', paymentController.getHistory);

export default router;