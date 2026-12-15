import { api } from '../../../conf/Api'
import type { Movie, MovieInput } from '../types'

export async function getMovies(): Promise<Movie[]> {
  const { data } = await api.get<{ data: Movie[] }>('/admin/movies')
  return data.data
}

export async function createMovie(movie: MovieInput): Promise<void> {
  await api.post('/admin/movies', movie)
}

export async function updateMovie(id: number, movie: MovieInput): Promise<void> {
  await api.put(`/admin/movies/${id}`, movie)
}

export async function deleteMovie(id: number): Promise<void> {
  await api.delete(`/admin/movies/${id}`)
}
