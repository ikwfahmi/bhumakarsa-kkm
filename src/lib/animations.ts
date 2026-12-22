export const motionEase = [0.22, 1, 0.36, 1] as const;

export const motionSpring = {
  type: "spring" as const,
  stiffness: 360,
  damping: 32,
  mass: 0.72,
};
