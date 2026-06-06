export function getUserTrust(state, userId, settings) {
  const user = state.users[userId];
  if (!user) return settings.trust.initial;
  return typeof user.trust === "number" ? user.trust : settings.trust.initial;
}

export function recordUserRating(state, { userId, stars, comparisonAverage }, settings) {
  if (!state.users[userId]) {
    state.users[userId] = {
      id: userId,
      trust: settings.trust.initial,
      ratings: 0,
      outliers: 0,
    };
  }

  const user = state.users[userId];
  user.ratings += 1;
  const delta = Math.abs(stars - comparisonAverage);
  if (Number.isFinite(comparisonAverage) && delta >= settings.trust.outlierDelta) {
    user.outliers += 1;
    user.trust = Math.max(settings.trust.min, Number((user.trust - settings.trust.outlierPenalty).toFixed(3)));
  } else if (Number.isFinite(comparisonAverage) && delta <= 1) {
    user.trust = Math.min(1, Number((user.trust + settings.trust.recoveryReward).toFixed(3)));
  }
  return user;
}

export function weightedAverage(ratings) {
  const totalWeight = ratings.reduce((sum, item) => sum + item.weight, 0);
  if (!totalWeight) return 0;
  const total = ratings.reduce((sum, item) => sum + item.stars * item.weight, 0);
  return Number((total / totalWeight).toFixed(2));
}
