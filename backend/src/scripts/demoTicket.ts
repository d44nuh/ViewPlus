// SOLO PARA PROBAR EN TU COMPUTADORA (no lo subas al repositorio).
// Simula una compra pagada sin pasar por Stripe y genera su boleto con QR,
// igual que lo haría el backend al confirmar un pago real.
//
// Uso (dentro de backend\):
//   npx tsx src/scripts/demoTicket.ts <correo-del-cliente> <id-de-la-funcion> <asientos>
// Ejemplo:
//   npx tsx src/scripts/demoTicket.ts cliente@viewplus.com 1 A1,A2
import { sequelize } from '../config/database.ts';
import { Payment, Reservation, Seat, Showtime, SoldSeat, User } from '../models/index.ts';
import { ticketService } from '../services/ticket.service.ts';

const [email, showtimeText, seatsText] = process.argv.slice(2);

async function main(): Promise<void> {
  if (!email || !showtimeText || !seatsText) {
    throw new Error('Uso: npx tsx src/scripts/demoTicket.ts <correo> <id-de-la-funcion> <asientos, ej. A1,A2>');
  }
  const seatLabels = seatsText.split(',').map((seat) => seat.trim().toUpperCase());

  const user = await User.findOne({ where: { email } });
  if (!user) throw new Error(`No existe un usuario con el correo ${email}`);

  const showtime = await Showtime.findByPk(Number(showtimeText));
  if (!showtime) throw new Error(`No existe la función ${showtimeText}`);

  // Los asientos deben existir en la sala y no estar vendidos
  for (const label of seatLabels) {
    const seat = await Seat.findOne({ where: { auditoriumId: showtime.auditoriumId, label, isActive: true } });
    if (!seat) throw new Error(`El asiento ${label} no existe en la sala de esa función`);
    const sold = await SoldSeat.findOne({ where: { showtimeId: showtime.id, seatLabel: label } });
    if (sold) throw new Error(`El asiento ${label} ya está vendido`);
  }

  const total = showtime.price * seatLabels.length;
  const stamp = Date.now();

  // Lo mismo que guarda el backend cuando Stripe confirma el cobro
  const reservation = await Reservation.create({
    userId: user.id,
    showtimeId: showtime.id,
    seatIds: seatLabels,
    totalAmount: total,
    currency: 'mxn',
    status: 'CONFIRMED',
    expiresAt: new Date(stamp + 10 * 60 * 1000),
  } as any);
  for (const label of seatLabels) {
    await SoldSeat.create({ showtimeId: showtime.id, seatLabel: label, reservationId: reservation.id } as any);
  }
  await Payment.create({
    reservationId: reservation.id,
    userId: user.id,
    stripePaymentIntentId: `pi_demo_${stamp}`,
    receiptReference: `DEMO-${stamp}`,
    amount: total,
    currency: 'mxn',
    status: 'SUCCEEDED',
    paymentMethodBrand: 'visa',
    cardLast4: '4242',
    paidAt: new Date(),
  } as any);

  const ticket = await ticketService.issueForReservation(reservation.id);
  console.log(`Boleto creado: ${ticket.bookingId}`);
  console.log(`Velo en http://localhost:5173/tickets/${ticket.bookingId} (inicia sesión como ${email})`);
}

main()
  .catch((error) => {
    console.error(`No se pudo crear el boleto: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
