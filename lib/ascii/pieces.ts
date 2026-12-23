import { createCar } from "./car";
import type { Piece } from "./engine";
import { createHub } from "./hub";
import { createMonument } from "./monument";
import { createPhone } from "./phone";
import { createRobot } from "./robot";
import { createSphere } from "./sphere";

export type PieceName = "sphere" | "monument" | "phone" | "car" | "hub" | "robot";

export const pieces: Record<PieceName, (labels: string[]) => Piece> = {
  sphere: createSphere,
  monument: createMonument,
  phone: createPhone,
  car: createCar,
  hub: createHub,
  robot: createRobot,
};
