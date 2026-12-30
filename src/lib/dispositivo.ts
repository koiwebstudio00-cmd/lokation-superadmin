const SISTEMAS: [RegExp, string][] = [[/iPhone|iPod/, "iPhone"], [/iPad/, "iPad"], [/Android.*Mobile/, "Celular Android"], [/Android/, "Tablet Android"], [/Mac/, "Mac"], [/Windows/, "Computadora Windows"], [/Linux/, "Computadora Linux"]];
const NAVEGADORES: [RegExp, string][] = [[/Edg/, "Edge"], [/OPR/, "Opera"], [/SamsungBrowser/, "Samsung Internet"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]];
const buscar = (lista: [RegExp, string][], texto: string) => lista.find(([patron]) => patron.test(texto))?.[1];

export const sistema = (userAgent: string) => buscar(SISTEMAS, userAgent);
/** "Mac con Chrome". */
export const dispositivo = (userAgent: string | null) => [sistema(userAgent ?? ""), buscar(NAVEGADORES, userAgent ?? "")].filter(Boolean).join(" con ") || "Dispositivo sin identificar";
