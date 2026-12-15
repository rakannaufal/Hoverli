import type { APIRoute } from 'astro'
export const prerender = false
export const GET: APIRoute = ({ redirect }) => redirect('/en/gallery', 301)
