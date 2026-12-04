"use client";

import { useEffect, useRef } from "react";

const IDLE_SHEET = "/mascot/skeleton-idle.png";
const RUN_SHEET = "/mascot/skeleton-run.png";

const FRAME_COLUMNS = 6;
const DIRECTION_ROWS = 8;
const FRAME_WIDTH = 40;
const FRAME_HEIGHT = (FRAME_WIDTH * 222) / 226;
const START_X = 16;
const START_Y = 42;
const MIN_CURSOR_DISTANCE = 52;
const MASCOT_SPEED = 85; // Maximum chase speed in pixels per second.
const RUN_PIXELS_PER_FRAME = 7;
const IDLE_FPS = 8;

// Sprite row order: S, SE, E, NE, N, NW, W, SW.
const DIRECTION_ROW_BY_OCTANT = [2, 1, 0, 7, 6, 5, 4, 3] as const;

function getDirectionRow(deltaX: number, deltaY: number) {
  const angle = Math.atan2(deltaY, deltaX);
  const octant = (Math.round(angle / (Math.PI / 4)) + 8) % 8;
  return DIRECTION_ROW_BY_OCTANT[octant];
}

export default function CursorSkeleton() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const sprite = spriteRef.current;

    if (!container || !sprite) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");

    if (reducedMotion.matches || coarsePointer.matches) return;

    const cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const current = { x: START_X, y: START_Y };
    let hasPointer = false;
    let directionRow = 0;
    let pendingDirectionRow = directionRow;
    let pendingDirectionSince = 0;
    let wasMoving = false;
    let runDistance = 0;
    let idleElapsed = 0;
    let lastFrameTime = performance.now();
    let currentSheet = "";
    let currentFrame = -1;
    let currentRow = -1;
    let animationFrame = 0;

    const setSpriteFrame = (moving: boolean, frame: number, row: number) => {
      const sheet = moving ? RUN_SHEET : IDLE_SHEET;

      if (sheet !== currentSheet) {
        currentSheet = sheet;
        sprite.style.backgroundImage = `url("${sheet}")`;
      }

      if (frame === currentFrame && row === currentRow) return;
      currentFrame = frame;
      currentRow = row;
      sprite.style.backgroundPosition = `${-frame * FRAME_WIDTH}px ${-row * FRAME_HEIGHT}px`;
    };

    const handlePointerMove = (event: PointerEvent) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      hasPointer = true;
    };

    const handlePointerLeave = () => {
      hasPointer = false;
    };

    const animate = (time: number) => {
      const elapsed = Math.min(time - lastFrameTime, 32);
      lastFrameTime = time;
      let destinationX = current.x;
      let destinationY = current.y;

      const mascotCenterX = current.x + FRAME_WIDTH / 2;
      const mascotCenterY = current.y + FRAME_HEIGHT / 2;
      const cursorDeltaX = cursor.x - mascotCenterX;
      const cursorDeltaY = cursor.y - mascotCenterY;
      const cursorDistance = Math.max(Math.hypot(cursorDeltaX, cursorDeltaY), 0.001);

      if (hasPointer && cursorDistance > MIN_CURSOR_DISTANCE) {
        destinationX = cursor.x - (cursorDeltaX / cursorDistance) * MIN_CURSOR_DISTANCE - FRAME_WIDTH / 2;
        destinationY = cursor.y - (cursorDeltaY / cursorDistance) * MIN_CURSOR_DISTANCE - FRAME_HEIGHT / 2;
      }

      if (hasPointer) {
        destinationX = Math.min(Math.max(destinationX, 6), window.innerWidth - FRAME_WIDTH - 6);
        destinationY = Math.min(Math.max(destinationY, 34), window.innerHeight - FRAME_HEIGHT - 6);
      }

      const travelX = destinationX - current.x;
      const travelY = destinationY - current.y;
      const travelDistance = Math.hypot(travelX, travelY);
      const moving = wasMoving ? travelDistance > 0.35 : travelDistance > 1.5;
      const travelStep = Math.min(travelDistance, (MASCOT_SPEED * elapsed) / 1000);

      if (moving) {
        const nextDirectionRow = getDirectionRow(travelX, travelY);

        if (!wasMoving) {
          directionRow = nextDirectionRow;
          pendingDirectionRow = nextDirectionRow;
          pendingDirectionSince = time;
        } else if (nextDirectionRow !== directionRow) {
          if (nextDirectionRow !== pendingDirectionRow) {
            pendingDirectionRow = nextDirectionRow;
            pendingDirectionSince = time;
          } else if (time - pendingDirectionSince > 70) {
            directionRow = nextDirectionRow;
          }
        } else {
          pendingDirectionRow = directionRow;
          pendingDirectionSince = time;
        }

        current.x += (travelX / travelDistance) * travelStep;
        current.y += (travelY / travelDistance) * travelStep;
      }
      container.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;

      if (moving !== wasMoving) {
        runDistance = 0;
        idleElapsed = 0;
        currentFrame = -1;
        wasMoving = moving;
      }

      if (moving) {
        runDistance += travelStep;
      } else {
        idleElapsed += elapsed;
      }

      const frame = moving
        ? Math.floor(runDistance / RUN_PIXELS_PER_FRAME) % FRAME_COLUMNS
        : Math.floor(idleElapsed / (1000 / IDLE_FPS)) % FRAME_COLUMNS;
      setSpriteFrame(moving, frame, directionRow);

      animationFrame = requestAnimationFrame(animate);
    };

    setSpriteFrame(false, 0, directionRow);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("blur", handlePointerLeave);
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    animationFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", handlePointerLeave);
      document.documentElement.removeEventListener("mouseleave", handlePointerLeave);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{
        width: FRAME_WIDTH,
        height: FRAME_HEIGHT,
        transform: `translate3d(${START_X}px, ${START_Y}px, 0)`,
      }}
    >
      <div
        ref={spriteRef}
        className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
        style={{
          width: FRAME_WIDTH,
          height: FRAME_HEIGHT,
          backgroundImage: `url("${IDLE_SHEET}")`,
          backgroundPosition: "0 0",
          backgroundRepeat: "no-repeat",
          backgroundSize: `${FRAME_WIDTH * FRAME_COLUMNS}px ${FRAME_HEIGHT * DIRECTION_ROWS}px`,
        }}
      />
    </div>
  );
}
