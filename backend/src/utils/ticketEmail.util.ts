import nodemailer from "nodemailer";

export interface TicketEmailData {
  to: string;
  bookingId: string;
  movieTitle: string;
  auditorium: string;
  date: string;
  showtime: string;
  seats: string[];
  qrImage: string;
}

export async function sendTicketEmail(data: TicketEmailData): Promise<void> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return;
  }

  const base64Content = data.qrImage.includes(",")
    ? data.qrImage.split(",")[1]
    : data.qrImage;

  if (!base64Content) {
    throw new Error("Invalid QR image base64 content");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: SMTP_FROM || '"ViewPlus" <no-reply@viewplus.local>',
    to: data.to,
    subject: `Tu boleto digital ViewPlus - ${data.movieTitle}`,
    html: `
      <h2>Boleto Digital - ViewPlus</h2>
      <p><strong>Reserva / Booking ID:</strong> ${data.bookingId}</p>
      <p><strong>Película:</strong> ${data.movieTitle}</p>
      <p><strong>Sala:</strong> ${data.auditorium}</p>
      <p><strong>Fecha:</strong> ${data.date}</p>
      <p><strong>Horario:</strong> ${data.showtime}</p>
      <p><strong>Asientos:</strong> ${data.seats.join(", ")}</p>
      <p>Presenta este código QR en el acceso a la sala:</p>
      <img src="cid:ticket-qr" alt="Código QR del boleto" />
    `,
    attachments: [
      {
        filename: `ticket-${data.bookingId}.png`,
        content: Buffer.from(base64Content, "base64"),
        cid: "ticket-qr",
      },
    ],
  });
}