// The roof over the stand between the football hall south of Högsbo and its northern pitch, off the city's aerial photo of 2025 (CC0). How high it is comes from its shadow beside the hall's; the posts are a guess (T57).
import { postRoof } from '../post-roof.js';

const [roof, ...posts] = postRoof(-3417.5, 4788, 112.9, 9.2, 3.9, 0.3, 13.6, '#8296a0', 12, 0.5);
export const BLOCKS = [roof, ...posts.map((post) => post.with(4, post[4] + 0.17))]; // m: the ground falls a little along the roof, and every post reaches into it
