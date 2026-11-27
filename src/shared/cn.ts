// АВТОКОПИЯ из /shared основного репозитория — правьте там и запустите `pnpm sync:shared`.
import clsx, { type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);
