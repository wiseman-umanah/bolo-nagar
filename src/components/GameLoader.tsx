"use client";
import dynamic from "next/dynamic";
import { Loading } from "./cinema/Loading";
/** The city is drawn in the browser, so it never renders on the server. */
const Game = dynamic(() => import("./Game").then((m) => m.Game), { ssr: false, loading: Loading });
export const GameLoader = () => <Game />;
