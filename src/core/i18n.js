// The visitor's language: import { t } from '../core/i18n.js', then t('Rain'). The Swedish goes into public/language/sv.js.
// It lives in public/ because updates.html, which is not part of the game's bundle, uses it too.
export { lang, t } from '../../public/language/i18n.js';
