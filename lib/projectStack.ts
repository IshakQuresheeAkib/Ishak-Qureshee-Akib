export interface ProjectStackStyle {
  topOffset: number;
  zIndex: number;
}

export function getProjectStackStyle(index: number): ProjectStackStyle {
  const safeIndex = Math.max(index, 0);

  return {
    topOffset: safeIndex * 20,
    zIndex: safeIndex + 1,
  };
}
