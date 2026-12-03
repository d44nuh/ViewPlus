export interface GetMoviesFilterDto {
  genre?: string;
  date?: string; // YYYY-MM-DD: Movies that day
  status?: 'cartelera' | 'proximamente' | 'finalizada';
  search?: string;
}

export interface BillboardShowtimeDto {
  id: number;
  auditoriumId: number;
  startTime: Date;
  price: number;
}