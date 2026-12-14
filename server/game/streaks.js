function updateBestAnswerStreaks(players, bestVoteCounts) {
  const maxVotes = Math.max(0, ...Object.values(bestVoteCounts));
  const bonuses = {};

  for (const player of players) {
    if (maxVotes > 0 && bestVoteCounts[player.id] === maxVotes) {
      player.answerStreak = (player.answerStreak || 0) + 1;
      player.bestAnswerStreak = Math.max(
        player.bestAnswerStreak || 0,
        player.answerStreak
      );
      bonuses[player.id] = Math.max(0, player.answerStreak - 1) * 50;
    } else {
      player.answerStreak = 0;
      bonuses[player.id] = 0;
    }
  }

  return { maxVotes, bonuses };
}

module.exports = { updateBestAnswerStreaks };
