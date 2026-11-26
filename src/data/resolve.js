// Pure data logic shared by the site and scripts/validate-world.mjs (no three.js, no DOM).

/**
 * Turn world.json into placed builds.
 * Builds without an explicit `position` take the next free plot on the timeline path, in Reel order.
 */
export function resolveWorld(world, plotCount) {
  const reels = [...(world.reels || [])].sort((a, b) => a.number - b.number);
  const builds = [];
  let nextPlot = 0;
  const warnings = [];

  for (const reel of reels) {
    (reel.builds || []).forEach((b, i) => {
      const entry = {
        ...b,
        id: `r${reel.number}-b${i}`,
        reel,
        owner: String(b.owner || '').replace(/^@/, ''),
        rotation: Number(b.rotation || 0),
        scale: b.scale == null ? 1 : Number(b.scale),
        plotIndex: null,
      };
      if (!Array.isArray(b.position)) {
        if (nextPlot < plotCount) entry.plotIndex = nextPlot++;
        else {
          warnings.push(`Reel ${reel.number} "${b.name}": no free plot left (${plotCount} plots). Give it a "position".`);
          return;
        }
      }
      builds.push(entry);
    });
  }

  const newestReel = reels.length ? reels[reels.length - 1] : null;
  const lastNumber = newestReel ? newestReel.number : 0;
  const comingSoon = [];
  const n = world.comingSoonPlots ?? 3;
  for (let i = 0; i < n && nextPlot + i < plotCount; i++) {
    comingSoon.push({ plotIndex: nextPlot + i, reelNumber: lastNumber + 1 + i });
  }

  return {
    channel: world.channel || {},
    reels,
    builds,
    newestReel,
    newestBuilds: builds.filter((b) => b.reel === newestReel),
    comingSoon,
    landmarkCount: builds.length,
    plotsLeft: plotCount - nextPlot,
    nextPlot: nextPlot < plotCount ? nextPlot : null,
    warnings,
  };
}
