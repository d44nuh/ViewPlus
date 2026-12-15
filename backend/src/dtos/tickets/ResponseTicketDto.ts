export class ResponseTicketDTO {
  public readonly id: number;
  public readonly reservationId: number;
  public readonly bookingId: string;
  public readonly transactionId: string;
  public readonly movieTitle: string;
  public readonly auditorium: string;
  public readonly date: string;
  public readonly showtime: string;
  public readonly seats: string[];
  public readonly qrCode: string;
  public readonly qrImage: string;
  public readonly status: 'ISSUED' | 'USED';
  public readonly usedAt: Date | null;

  private constructor(data: {
    id: number;
    reservationId: number;
    bookingId: string;
    transactionId: string;
    movieTitle: string;
    auditorium: string;
    date: string;
    showtime: string;
    seats: string[];
    qrCode: string;
    qrImage: string;
    status: 'ISSUED' | 'USED';
    usedAt: Date | null;
  }) {
    this.id = data.id;
    this.reservationId = data.reservationId;
    this.bookingId = data.bookingId;
    this.transactionId = data.transactionId;
    this.movieTitle = data.movieTitle;
    this.auditorium = data.auditorium;
    this.date = data.date;
    this.showtime = data.showtime;
    this.seats = data.seats;
    this.qrCode = data.qrCode;
    this.qrImage = data.qrImage;
    this.status = data.status;
    this.usedAt = data.usedAt;
  }

  public static create(obj: unknown): ResponseTicketDTO {
    if (!obj || typeof obj !== 'object') {
      throw new Error('ticket response data is required');
    }

    const raw = obj as Record<string, unknown>;
    const source =
      raw.dataValues && typeof raw.dataValues === 'object'
        ? (raw.dataValues as Record<string, unknown>)
        : raw;

    return new ResponseTicketDTO({
      id: Number(source.id),
      reservationId: Number(source.reservationId),
      bookingId: String(source.bookingId),
      transactionId: String(source.transactionId),
      movieTitle: String(source.movieTitle),
      auditorium: String(source.auditorium),
      date: String(source.date),
      showtime: String(source.showtime),
      seats: Array.isArray(source.seats) ? (source.seats as string[]) : [],
      qrCode: String(source.qrCode),
      qrImage: String(source.qrImage),
      status: source.status === 'USED' ? 'USED' : 'ISSUED',
      usedAt: (source.usedAt as Date | null) ?? null,
    });
  }
}