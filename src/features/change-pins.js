// Pins on the city seen from above, where something changed in the last hours (src/ui/change-pins.js), one part of the news: src/ui/news.js.
import { createPins } from '../ui/change-pins.js';
import { addNews } from '../ui/news.js';

export default { name: 'change-pins', order: 96, init: (ctx) => addNews(ctx, createPins) };
