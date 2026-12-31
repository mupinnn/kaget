/** Waits for running animations and transitions to end. Endless ones, like spinners, don't count. */
export async function settled() {
  const running = document
    .getAnimations()
    .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity);
  await Promise.allSettled(running.map((animation) => animation.finished));
}
