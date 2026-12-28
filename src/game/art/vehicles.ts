import type { Dir, Sheet } from "./people";
import { INK, type Img, flip, make, outlined, shade } from "./raster";

export type VehicleArt = Record<Dir, Img>;
const four = (right: Img, up: Img, down: Img): VehicleArt => ({ right, left: flip(right), up, down });

export const auto: VehicleArt = four(
  outlined(make(46, 34, ({ r, o }) => {
    r(6, 0, 30, 4, "#ffcf33"); r(3, 3, 36, 4, "#ffcf33"); r(3, 7, 3, 12, "#ffcf33"); r(6, 7, 26, 12, "#46324f"); r(20, 7, 2, 12, "#ffcf33"); r(32, 6, 4, 4, "#ffcf33"); r(33, 9, 6, 9, "#a8d8e4"); r(38, 12, 3, 8, "#ffcf33");
    r(1, 18, 42, 9, "#2f8f4e"); r(1, 18, 42, 2, "#ffcf33"); r(8, 21, 9, 3, "#fff8ea"); r(43, 20, 2, 3, "#ffe08a"); r(8, 13, 9, 6, "#d64b3a");
    for (const x of [10, 36]) { o(x, 28, 5, 5, INK); o(x, 28, 2, 2, "#b9bcc9"); }
  })),
  outlined(make(26, 34, ({ r }) => { r(3, 0, 20, 5, "#ffcf33"); r(1, 4, 24, 12, "#ffcf33"); r(4, 7, 18, 6, "#46324f"); r(0, 15, 26, 13, "#2f8f4e"); r(0, 15, 26, 2, "#ffcf33"); r(7, 19, 12, 5, "#fff8ea"); r(9, 21, 8, 1, INK); r(1, 24, 4, 3, "#e4483f"); r(21, 24, 4, 3, "#e4483f"); r(2, 28, 5, 6, INK); r(19, 28, 5, 6, INK); })),
  outlined(make(26, 34, ({ r }) => { r(3, 0, 20, 5, "#ffcf33"); r(1, 4, 24, 13, "#ffcf33"); r(4, 6, 18, 9, "#a8d8e4"); r(12, 6, 2, 9, "#ffcf33"); r(2, 17, 22, 11, "#2f8f4e"); r(2, 17, 22, 2, "#ffcf33"); r(9, 20, 8, 5, "#ffe08a"); r(3, 21, 4, 3, "#ff9d1c"); r(19, 21, 4, 3, "#ff9d1c"); r(10, 28, 6, 6, INK); })),
);

export function car(body: string): VehicleArt {
  const dark = shade(body), glass = "#a8d8e4";
  return four(
    outlined(make(46, 25, ({ r, o }) => { r(12, 0, 21, 3, body); r(9, 2, 27, 9, body); r(12, 4, 9, 6, glass); r(23, 4, 9, 6, glass); r(1, 10, 44, 10, body); r(0, 13, 46, 6, body); r(1, 17, 44, 3, dark); r(43, 12, 3, 3, "#ffe08a"); r(0, 12, 2, 3, "#e4483f"); r(22, 12, 1, 7, dark); r(25, 13, 3, 1, INK); for (const x of [10, 35]) { o(x, 19, 5, 5, INK); o(x, 19, 2, 2, "#d9dbe4"); } })),
    outlined(make(26, 36, ({ r }) => { r(3, 0, 20, 34, body); r(1, 4, 24, 27, body); r(4, 6, 18, 5, glass); r(4, 11, 18, 11, shade(body, 14)); r(4, 23, 18, 5, "#6f92bd"); r(1, 30, 24, 3, dark); r(3, 31, 5, 2, "#e4483f"); r(18, 31, 5, 2, "#e4483f"); r(0, 8, 2, 7, INK); r(24, 8, 2, 7, INK); r(0, 24, 2, 7, INK); r(24, 24, 2, 7, INK); })),
    outlined(make(26, 36, ({ r }) => { r(3, 0, 20, 35, body); r(1, 4, 24, 28, body); r(4, 3, 18, 4, "#6f92bd"); r(4, 8, 18, 11, shade(body, 14)); r(4, 19, 18, 6, glass); r(3, 27, 20, 5, dark); r(9, 28, 8, 3, "#d9dbe4"); r(3, 28, 4, 4, "#ffe08a"); r(19, 28, 4, 4, "#ffe08a"); r(0, 8, 2, 7, INK); r(24, 8, 2, 7, INK); r(0, 24, 2, 7, INK); r(24, 24, 2, 7, INK); })),
  );
}

/** The painted highway truck. */
export const truck: VehicleArt = four(
  outlined(make(66, 40, ({ r, o }) => {
    r(0, 2, 44, 28, "#f07d2b"); r(0, 2, 44, 3, "#ffc629"); r(0, 27, 44, 4, "#2f8f83"); for (let i = 0; i < 5; i++) { o(6 + i * 8, 15, 3, 4, i % 2 ? "#d9245f" : "#fff4dc"); r(5 + i * 8, 14, 2, 2, "#ffc629"); r(3 + i * 9, 7, 5, 2, "#2f8f83"); r(3 + i * 9, 22, 5, 2, "#35508c"); }
    r(46, 5, 16, 26, "#2f6fb5"); r(46, 2, 14, 4, "#ffc629"); r(50, 9, 10, 9, "#a8d8e4"); r(46, 20, 18, 3, "#ffc629"); r(62, 23, 4, 4, "#ffe08a"); r(44, 28, 20, 4, INK); for (const x of [9, 22, 54]) { o(x, 33, 6, 6, INK); o(x, 33, 2, 2, "#ffc629"); }
  })),
  outlined(make(32, 48, ({ r, o }) => { r(1, 2, 30, 38, "#f07d2b"); r(1, 2, 30, 3, "#ffc629"); r(4, 7, 24, 20, "#ffc629"); o(15, 16, 7, 7, "#d9245f"); o(15, 16, 3, 3, "#fff4dc"); r(3, 29, 26, 7, "#2f8f83"); for (let i = 0; i < 6; i++) r(5 + i * 4, 31, 2, 3, "#fff4dc"); r(2, 37, 5, 3, "#e4483f"); r(25, 37, 5, 3, "#e4483f"); r(3, 41, 7, 6, INK); r(22, 41, 7, 6, INK); })),
  outlined(make(32, 48, ({ r }) => { r(1, 0, 30, 14, "#f07d2b"); r(2, 8, 28, 5, "#ffc629"); for (let i = 0; i < 6; i++) r(4 + i * 4, 9, 2, 3, i % 2 ? "#d9245f" : "#2f8f83"); r(2, 13, 28, 28, "#2f6fb5"); r(5, 16, 22, 10, "#a8d8e4"); r(15, 16, 2, 10, "#2f6fb5"); r(2, 28, 28, 3, "#ffc629"); r(9, 32, 14, 7, "#d9dbe4"); for (let y = 33; y < 39; y += 2) r(9, y, 14, 1, INK); r(3, 32, 5, 5, "#ffe08a"); r(24, 32, 5, 5, "#ffe08a"); r(3, 41, 7, 6, INK); r(22, 41, 7, 6, INK); })),
);

const scooterSide = (body: string) => make(28, 17, ({ r, o }) => { for (const x of [5, 22]) { o(x, 12, 4, 4, INK); o(x, 12, 1, 1, "#d9dbe4"); } r(1, 5, 12, 6, body); r(8, 9, 13, 3, shade(body)); r(2, 3, 11, 3, "#46324f"); r(19, 1, 3, 11, body); r(17, 0, 6, 2, INK); r(22, 3, 2, 3, "#ffe08a"); r(0, 6, 1, 2, "#e4483f"); });
const scooterEnd = (body: string, front: boolean) => make(14, 17, ({ r }) => { r(4, 3, 6, 10, body); r(3, 6, 8, 5, body); r(0, 2, 14, 2, INK); r(5, 11, 4, 6, INK); if (front) r(5, 4, 4, 3, "#ffe08a"); else { r(5, 2, 4, 3, "#46324f"); r(5, 8, 4, 2, "#e4483f"); } });

/** A scooter, with a rider on it if you pass one. */
export function scooter(body: string, rider?: Sheet): VehicleArt {
  if (!rider) { const side = outlined(scooterSide(body)); return four(side, outlined(scooterEnd(body, false)), outlined(scooterEnd(body, true))); }
  const top = (dir: Dir) => make(18, 19, ({ g }) => g.drawImage(rider[dir][0], 0, 0, 18, 19, 0, 0, 18, 19));
  const bike = outlined(scooterSide(body));
  const end = (dir: "up" | "down") => make(18, 34, ({ g }) => { const b = outlined(scooterEnd(body, dir === "down")); if (dir === "down") { g.drawImage(top(dir), 0, 0); g.drawImage(b, 1, 14); } else { g.drawImage(b, 1, 14); g.drawImage(top(dir), 0, 1); } });
  return four(make(30, 35, ({ g }) => { g.drawImage(top("right"), 3, 1); g.drawImage(bike, 0, 16); }), end("up"), end("down"));
}

export const boat = outlined(make(52, 26, ({ r }) => { r(24, 0, 2, 12, "#7a4a2f"); r(26, 0, 12, 5, "#d9245f"); r(26, 5, 8, 2, "#ffc629"); r(2, 12, 48, 4, "#c98f52"); r(4, 16, 44, 4, "#e4483f"); r(8, 20, 36, 4, "#a5422e"); r(6, 17, 40, 1, "#ffc629"); r(12, 10, 6, 3, "#7a4a2f"); r(34, 10, 6, 3, "#7a4a2f"); }));
export const tractor = outlined(make(42, 32, ({ r, o }) => { r(4, 0, 16, 2, "#fff4dc"); r(5, 2, 2, 12, INK); r(17, 2, 2, 12, INK); r(3, 13, 18, 9, "#e4483f"); r(18, 11, 18, 10, "#e4483f"); r(34, 13, 3, 6, "#d9dbe4"); r(28, 3, 2, 8, INK); r(22, 14, 8, 1, "#ffc629"); o(10, 22, 9, 9, INK); o(10, 22, 5, 5, "#ffc629"); o(10, 22, 1, 1, INK); o(33, 25, 6, 6, INK); o(33, 25, 2, 2, "#ffc629"); }));
export const swan = outlined(make(24, 20, ({ r, o }) => { o(10, 13, 9, 5, "#ffffff"); r(17, 2, 3, 10, "#fff"); r(16, 1, 5, 4, "#fff"); r(21, 3, 3, 2, "#f28a2e"); r(19, 2, 1, 1, INK); r(4, 10, 9, 3, "#d9245f"); r(1, 16, 19, 1, "#d7dbe2"); }));

const engine = outlined(make(70, 38, ({ r, o }) => { r(0, 4, 66, 26, "#35508c"); r(0, 16, 66, 4, "#ffc629"); r(50, 7, 14, 8, "#a8d8e4"); r(64, 20, 4, 5, "#ffe08a"); r(0, 1, 44, 3, "#2b3f70"); for (let x = 5; x < 44; x += 10) r(x, 7, 6, 7, "#2b3f70"); r(0, 30, 68, 3, INK); for (const x of [9, 22, 44, 57]) o(x, 34, 3, 3, INK); }));
const coach = outlined(make(78, 36, ({ r, o }) => { r(0, 2, 76, 26, "#5b9bd5"); r(0, 2, 76, 3, "#8fc1ea"); r(0, 20, 76, 3, "#fff4dc"); for (let x = 5; x < 72; x += 11) { r(x, 8, 8, 8, "#2b3f70"); for (let y = 10; y < 16; y += 2) r(x, y, 8, 1, "#8a8da0"); } r(0, 28, 76, 3, INK); for (const x of [10, 22, 54, 66]) o(x, 32, 3, 3, INK); }));
/** One picture of the whole express, so it can slide along the line. */
export const train = make(74 + 80 * 5, 40, ({ g }) => { for (let i = 0; i < 5; i++) g.drawImage(coach, i * 80, 2); g.drawImage(engine, 400, 0); });

/** The country bus that brings you to town. */
export const bus: VehicleArt = four(
  outlined(make(88, 46, ({ r, o }) => {
    r(14, 0, 44, 5, "#7a4a2f"); r(18, -1, 12, 5, "#2f8f83"); r(33, 0, 10, 4, "#d9245f"); r(46, 0, 9, 4, "#ffc629");
    r(0, 5, 86, 32, "#d9443f"); r(0, 5, 86, 4, "#fff4dc"); r(0, 24, 86, 5, "#ffc629"); r(0, 33, 86, 4, "#a5302c"); for (let x = 5; x < 62; x += 11) { r(x, 11, 9, 10, "#a8d8e4"); r(x, 11, 9, 2, "#d3eef5"); } r(66, 11, 8, 24, "#5f2b2b"); r(67, 12, 6, 10, "#a8d8e4"); r(77, 11, 9, 11, "#a8d8e4"); r(84, 28, 3, 4, "#ffe08a"); for (const x of [17, 68]) { o(x, 38, 6, 6, INK); o(x, 38, 2, 2, "#d9dbe4"); }
  })),
  outlined(make(36, 62, ({ r }) => { r(1, 0, 34, 54, "#fff4dc"); r(4, 4, 28, 34, "#e8d9b5"); r(6, 7, 11, 10, "#2f8f83"); r(19, 9, 11, 13, "#d9245f"); r(8, 21, 9, 10, "#c98f52"); r(1, 40, 34, 16, "#d9443f"); r(5, 42, 26, 7, "#6f92bd"); r(1, 51, 34, 3, "#ffc629"); r(2, 54, 6, 3, "#ff6a5c"); r(28, 54, 6, 3, "#ff6a5c"); r(3, 57, 7, 5, INK); r(26, 57, 7, 5, INK); })),
  outlined(make(36, 62, ({ r }) => { r(1, 0, 34, 36, "#fff4dc"); r(4, 3, 28, 28, "#e8d9b5"); r(6, 6, 11, 10, "#2f8f83"); r(19, 5, 11, 13, "#d9245f"); r(9, 19, 9, 10, "#c98f52"); r(1, 32, 34, 25, "#d9443f"); r(5, 29, 26, 5, "#2b1b3a"); r(8, 30, 20, 3, "#ffc629"); r(4, 36, 28, 10, "#a8d8e4"); r(17, 36, 2, 10, "#d9443f"); r(1, 48, 34, 3, "#ffc629"); r(10, 52, 16, 4, "#d9dbe4"); r(3, 52, 5, 4, "#ffe08a"); r(28, 52, 5, 4, "#ffe08a"); r(3, 57, 7, 5, INK); r(26, 57, 7, 5, INK); })),
);
