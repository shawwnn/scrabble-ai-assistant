export const BOARD_ZOOM_SCALE = 1.7;

export type BoardZoomMode = "full" | "focused";

export type BoardZoomPoint = {
  x: number;
  y: number;
};

export type BoardZoomRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type BoardZoomOffset = {
  x: number;
  y: number;
};

export function clampBoardZoomPoint(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function getBoardZoomFocus(
  clientX: number,
  clientY: number,
  rect: BoardZoomRect,
): BoardZoomPoint {
  return {
    x: clampBoardZoomPoint((clientX - rect.left) / rect.width),
    y: clampBoardZoomPoint((clientY - rect.top) / rect.height),
  };
}

export function getBoardZoomOffset(
  viewportWidth: number,
  viewportHeight: number,
  stageWidth: number,
  stageHeight: number,
  focus: BoardZoomPoint,
): BoardZoomOffset {
  const x = clampBoardZoomPoint(focus.x);
  const y = clampBoardZoomPoint(focus.y);
  const targetX = viewportWidth / 2 - x * stageWidth * BOARD_ZOOM_SCALE;
  const targetY = viewportHeight / 2 - y * stageHeight * BOARD_ZOOM_SCALE;

  return clampBoardZoomOffset(viewportWidth, viewportHeight, stageWidth, stageHeight, {
    x: targetX,
    y: targetY,
  });
}

export function clampBoardZoomOffset(
  viewportWidth: number,
  viewportHeight: number,
  stageWidth: number,
  stageHeight: number,
  offset: BoardZoomOffset,
): BoardZoomOffset {
  const minX = viewportWidth - stageWidth * BOARD_ZOOM_SCALE;
  const minY = viewportHeight - stageHeight * BOARD_ZOOM_SCALE;
  return {
    x: Math.min(0, Math.max(minX, offset.x)),
    y: Math.min(0, Math.max(minY, offset.y)),
  };
}
