const moodValues = ['idle', 'happy', 'relaxed', 'curious', 'playful', 'sleepy', 'excited'];
const actions = ['pet', 'explore', 'play', 'rest'];

export function normalizePetCare(value) {
  const care = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  const score = (input, fallback) => {
    const number = Number(input);
    return Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : fallback;
  };
  return {
    affection: 0,
    happiness: 65,
    mood: 'idle',
    resting: false,
    rewardDate: '',
    rewardedActions: [],
    ...care,
    affection: score(care.affection, 0),
    happiness: score(care.happiness, 65),
    mood: moodValues.includes(care.mood) ? care.mood : 'idle',
    resting: care.resting === true,
    rewardDate: typeof care.rewardDate === 'string' ? care.rewardDate : '',
    rewardedActions: Array.isArray(care.rewardedActions)
      ? care.rewardedActions.filter(action => action === 'explore' || action === 'play')
      : [],
  };
}

export function petIdleReaction(value) {
  const care = normalizePetCare(value);
  return care.resting ? 'sleepy' : care.mood === 'playful' ? 'idle' : care.mood;
}

export function applyPetInteraction({ current, action, pet, today }) {
  if (!actions.includes(action)) return null;
  const care = normalizePetCare(current.petCare);
  if (care.resting && action !== 'rest') return null;

  const limit = value => Math.max(0, Math.min(100, value));
  let nextCare = { ...care };
  let reaction = 'happy';
  let message = '';
  let xp = 0;
  let coins = 0;

  if (action === 'pet') {
    const relaxed = pet.key === 'frog';
    nextCare = {
      ...care,
      affection: limit(care.affection + 3),
      happiness: limit(care.happiness + 5),
      mood: relaxed ? 'relaxed' : 'happy',
    };
    reaction = relaxed ? 'relaxed' : 'happy';
    message = pet.petMessage;
  } else if (action === 'explore' || action === 'play') {
    const claimed = care.rewardDate === today ? care.rewardedActions : [];
    const canReward = !claimed.includes(action);
    if (canReward) {
      xp = action === 'play' ? 5 : 2;
      coins = action === 'play' ? 2 : 1;
    }
    nextCare = {
      ...care,
      affection: limit(care.affection + 1),
      happiness: limit(care.happiness + (action === 'play' ? 9 : 3)),
      mood: action === 'play' ? 'playful' : 'curious',
      rewardDate: today,
      rewardedActions: canReward ? [...claimed, action] : claimed,
    };
    reaction = action === 'play' ? 'excited' : 'curious';
    message = `${action === 'play' ? pet.playMessage : pet.exploreMessage}${canReward
      ? ` +${xp} XP · +${coins} kolikkoa`
      : ' Päivän palkinto on jo lunastettu.'}`;
  } else if (care.resting) {
    nextCare = { ...care, resting: false, mood: 'relaxed', happiness: limit(care.happiness + 2) };
    message = `${current.petName} heräsi levänneenä. Mukavaa jatkoa yhdessä.`;
  } else {
    nextCare = { ...care, resting: true, mood: 'sleepy' };
    reaction = 'sleepy';
    message = `${current.petName} käpertyy lepäämään. Voit herättää sen milloin vain.`;
  }

  const history = Array.isArray(current.history) ? [...current.history] : [];
  if (xp || coins) {
    history.push({
      id: `pet-${action}-${today}`,
      title: action === 'play' ? 'Lemmikin leikki' : 'Lemmikin tutkimusretki',
      category: 'Virtuaalilemmikki',
      icon: '🐾',
      date: today,
      xp,
      coins,
    });
  }

  return {
    nextDb: {
      ...current,
      petCare: nextCare,
      history,
      xp: (Number(current.xp) || 0) + xp,
      coins: (Number(current.coins) || 0) + coins,
    },
    reaction,
    message,
  };
}
