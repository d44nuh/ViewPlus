import { body } from "express-validator";

export const generateTicketValidator = [
  body("transactionId").notEmpty().withMessage("transactionId is required"),
  body("bookingId").notEmpty().withMessage("bookingId is required"),
  body("paymentStatus").notEmpty().withMessage("paymentStatus is required"),
  body("customerEmail").isEmail().withMessage("valid customerEmail is required"),
  body("movieTitle").notEmpty().withMessage("movieTitle is required"),
  body("auditorium").notEmpty().withMessage("auditorium is required"),
  body("date").notEmpty().withMessage("date is required"),
  body("showtime").notEmpty().withMessage("showtime is required"),
  body("seats")
    .isArray({ min: 1 })
    .withMessage("seats must be a non-empty array"),
];

export const validateQrValidator = [
  body("qrCode").notEmpty().withMessage("qrCode is required"),
];