import { INK, type Img, type Pen, make } from "./raster";

const drawings: Record<string, (pen: Pen) => void> = {
  rupee: ({ r, o }) => { o(7, 7, 7, 7, INK); o(7, 7, 6, 6, "#ffc629"); r(4, 4, 7, 1, INK); r(4, 6, 7, 1, INK); r(8, 4, 2, 4, INK); r(5, 8, 3, 1, INK); r(7, 9, 1, 1, INK); r(8, 10, 1, 1, INK); r(9, 11, 1, 1, INK); },
  tomato: ({ r, o }) => { o(7, 9, 6, 5, INK); o(7, 9, 5, 4, "#e4483f"); r(4, 7, 2, 2, "#ffb0a6"); r(5, 3, 5, 2, "#3f9a48"); r(7, 1, 1, 3, "#3f9a48"); },
  medicine: ({ r }) => { r(3, 4, 10, 11, INK); r(4, 5, 8, 9, "#fff"); r(4, 1, 8, 4, INK); r(5, 2, 6, 2, "#5bb0c9"); r(7, 7, 2, 6, "#2f9e58"); r(5, 9, 6, 2, "#2f9e58"); },
  chai: ({ r }) => { r(3, 5, 10, 10, INK); r(4, 6, 8, 8, "#c97b3c"); r(4, 6, 8, 2, "#f3dcbf"); r(5, 1, 1, 3, "#8a8da0"); r(9, 0, 1, 3, "#8a8da0"); },
  bag: ({ r, o }) => { r(2, 7, 12, 8, INK); r(3, 8, 10, 6, "#c98f52"); r(3, 10, 10, 1, "#8d5a32"); o(5, 5, 2, 2, "#e4483f"); o(10, 5, 2, 2, "#58a84a"); r(7, 2, 2, 5, "#f28a2e"); },
  ball: ({ r, o }) => { o(7, 8, 6, 6, INK); o(7, 8, 5, 5, "#e4483f"); r(4, 5, 2, 2, "#ffb0a6"); for (let i = 0; i < 9; i++) r(9 - (i % 2), 4 + i, 1, 1, "#fff"); },
  photo: ({ r, o }) => { r(1, 2, 14, 13, INK); r(2, 3, 12, 11, "#c98f52"); r(4, 5, 8, 7, "#f3dcbf"); o(7, 7, 1, 1, "#7a4a2f"); r(6, 9, 4, 3, "#7a4a2f"); },
  book: ({ r }) => { r(1, 2, 14, 12, INK); r(2, 3, 6, 10, "#fff8ea"); r(8, 3, 6, 10, "#f3e3c4"); r(7, 3, 2, 10, "#d9245f"); for (let y = 5; y < 12; y += 2) { r(3, y, 3, 1, "#8a8da0"); r(10, y, 3, 1, "#8a8da0"); } },
};
export const icon: Record<string, Img> = Object.fromEntries(Object.entries(drawings).map(([k, draw]) => [k, make(16, 16, draw)]));
