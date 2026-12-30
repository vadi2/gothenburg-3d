// The card "Being built right now" (src/ui/live-card.js), one part of the news: src/ui/news.js.
import { createLiveCard } from '../ui/live-card.js';
import { addNews } from '../ui/news.js';

export default { name: 'live-card', order: 95, init: (ctx) => addNews(ctx, createLiveCard) };
