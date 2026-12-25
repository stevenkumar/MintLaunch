import { Router, type Request, type Response } from "express";
import { sendSuccess } from "../../core/utils/response";
import {
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
} from "./payment.schemas";
import * as paymentService from "./payment.service";

const router = Router();

/** POST /api/v1/payments/razorpay/order — compute total server-side & create Razorpay order. */
router.post("/razorpay/order", async (req: Request, res: Response): Promise<void> => {
  const input = createRazorpayOrderSchema.parse(req.body);
  const order = await paymentService.createRazorpayOrder(input);
  sendSuccess(res, order, { status: 201 });
});

/** POST /api/v1/payments/razorpay/verify — verify HMAC signature & record paid lead. */
router.post("/razorpay/verify", async (req: Request, res: Response): Promise<void> => {
  const input = verifyRazorpayPaymentSchema.parse(req.body);
  const result = await paymentService.verifyRazorpayPayment(input);
  sendSuccess(res, result, { status: 201 });
});

export default router;
