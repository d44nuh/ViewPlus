export class CreateTicketDTO {
  public readonly transactionId: string;
  public readonly bookingId: string;
  public readonly paymentStatus: string;
  public readonly customerEmail: string;
  public readonly movieTitle: string;
  public readonly auditorium: string;
  public readonly date: string;
  public readonly showtime: string;
  public readonly seats: string[];

  private constructor(data: {
    transactionId: string;
    bookingId: string;
    paymentStatus: string;
    customerEmail: string;
    movieTitle: string;
    auditorium: string;
    date: string;
    showtime: string;
    seats: string[];
  }) {
    this.transactionId = data.transactionId;
    this.bookingId = data.bookingId;
    this.paymentStatus = data.paymentStatus;
    this.customerEmail = data.customerEmail;
    this.movieTitle = data.movieTitle;
    this.auditorium = data.auditorium;
    this.date = data.date;
    this.showtime = data.showtime;
    this.seats = data.seats;
  }

  public static create(obj: unknown): CreateTicketDTO {
    if (!obj || typeof obj !== "object") {
      throw new Error("ticket data is required");
    }

    const {
      transactionId,
      bookingId,
      paymentStatus,
      customerEmail,
      movieTitle,
      auditorium,
      date,
      showtime,
      seats,
    } = obj as Record<string, unknown>;

    if (typeof transactionId !== "string" || !transactionId.trim()) {
      throw new Error("transactionId is required");
    }
    if (typeof bookingId !== "string" || !bookingId.trim()) {
      throw new Error("bookingId is required");
    }
    if (typeof paymentStatus !== "string" || !paymentStatus.trim()) {
      throw new Error("paymentStatus is required");
    }
    if (typeof customerEmail !== "string" || !customerEmail.trim()) {
      throw new Error("customerEmail is required");
    }
    if (typeof movieTitle !== "string" || !movieTitle.trim()) {
      throw new Error("movieTitle is required");
    }
    if (typeof auditorium !== "string" || !auditorium.trim()) {
      throw new Error("auditorium is required");
    }
    if (typeof date !== "string" || !date.trim()) {
      throw new Error("date is required");
    }
    if (typeof showtime !== "string" || !showtime.trim()) {
      throw new Error("showtime is required");
    }
    if (!Array.isArray(seats) || seats.length === 0 || seats.some((s) => typeof s !== "string" || !s.trim())) {
      throw new Error("seats must be a non-empty array of strings");
    }

    return new CreateTicketDTO({
      transactionId: transactionId.trim(),
      bookingId: bookingId.trim(),
      paymentStatus: paymentStatus.trim().toUpperCase(),
      customerEmail: customerEmail.trim(),
      movieTitle: movieTitle.trim(),
      auditorium: auditorium.trim(),
      date: date.trim(),
      showtime: showtime.trim(),
      seats: seats.map((s) => s.trim()),
    });
  }
}