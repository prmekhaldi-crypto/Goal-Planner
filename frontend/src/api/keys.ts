export const ME_KEY = ['me'] as const
export const GOALS_KEY = ['goals'] as const
export const goalKey = (id: number) => ['goal', id] as const
