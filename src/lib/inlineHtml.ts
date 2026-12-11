/** A heading or question written in the admin. A backend that does not send the formatted version yet gets the plain words, so the build never fails on it. */
export const inlineHtml = (html: string | null | undefined, text: string) => ({ __html: html ?? text.replace(/&/g, "&amp;").replace(/</g, "&lt;") });
