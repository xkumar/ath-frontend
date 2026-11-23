const FLAG_FILES: Record<string, string> = { ch: "switzerland", us: "usa", id: "indonesia", kr: "south-korea" };

/** Flag picture of a country (two-letter code, lower case). */
export const flagFor = (code: string) => (code === "np" ? "/m/flags/np.svg" : FLAG_FILES[code] ? `/m/experts/flag-${FLAG_FILES[code]}.webp` : `/m/flags/${code}.png`);
