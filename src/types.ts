export type Profile = {
  name: string
  age: number
  gym: string
  sport: string
  weight: number
  listed: boolean
}
export type User = Profile & { id: string; email: string }
export type Workout = { id: string; reps: number; seconds: number; at: number }
export type Account = { user: User; workouts: Workout[] }
export type Rank = { name: string; gym: string; reps: number; rank: number; me: boolean }
export const day = 86_400_000
