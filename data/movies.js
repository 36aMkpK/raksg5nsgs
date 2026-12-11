/**
 * Hayerov Movies & Cartoons Catalog Data
 *
 * Item structure:
 * {
 *   id: string,
 *   slug: string,
 *   type: 'movie' | 'cartoon',
 *   origin: 'armenian' | 'dubbed' | 'foreign',
 *   title: { hy: string, ru: string, en: string },
 *   description: { hy: string, ru: string, en: string },
 *   year: number | string,
 *   duration: string,
 *   genre: { hy: string, ru: string, en: string },
 *   country: { hy: string, ru: string, en: string },
 *   actors: string[],
 *   director: string,
 *   poster: string,
 *   backdrop: string,
 *   iframeUrl: string,
 *   featured: boolean,
 *   popular: boolean,
 *   status: string
 * }
 */
window.HAYEROV_MOVIES = [];
