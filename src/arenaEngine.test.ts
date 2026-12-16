import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ACTIVE_HAND_LIMIT,
  MATCH_DECK_POOL_SIZE,
  acceptPartnerOffer,
  advanceAfterClash,
  assignCardToRole,
  buildPlayerArenaHand,
  calculateShadowExtractionChance,
  canEndPhase,
  completeAriseExtraction,
  createInitialColiseumState,
  doesCardMatchRole,
  endPlanningPhase,
  getLeaderRoleBanner,
  offerPartnerCard,
  resolveClaimLeadershipClash,
  resolveFormationClash,
  resolvePreMatchCoinFlip,
  sendStrategyPing,
  swapLeaderAfterTurn2,
  triggerAriseShatter,
  unassignRoleSlot,
} from './arenaEngine';
import { INITIAL_DECK } from './gameState';

test('buildPlayerArenaHand provides strictly 3 active hand cards from a balanced 6-card pool', () => {
  const hand = buildPlayerArenaHand(INITIAL_DECK);
  assert.equal(hand.length, ACTIVE_HAND_LIMIT);
  assert.equal(hand.length, 3);
  assert.ok(hand.some((c) => c.special === 'Double Attack' || c.special === 'Pierce'));
  assert.ok(hand.some((c) => c.special === 'Shield'));
  assert.ok(
    hand.some((c) => c.special === 'Drain' || c.special === 'Heal' || c.special === 'Steal'),
  );
  for (const card of hand) {
    assert.ok(card.maxHp > 0);
    assert.equal(card.currentHp, card.maxHp);
  }
});

test('1v1 starts with strictly 3 active hand cards + 3 reserve cards (6 total) and auto-draws reserve after clash', () => {
  let state = createInitialColiseumState('Balanced', INITIAL_DECK, {
    shadowMonarchLevel: 2,
    mode: '1v1',
    playerRank: 'E',
  });
  assert.equal(state.playerHp, 12);
  assert.equal(state.opponentHp, 12);
  assert.equal(state.maxTurns, 4);
  assert.equal(state.phase, 'PLANNING');
  assert.equal(state.playerHand.length, ACTIVE_HAND_LIMIT);
  assert.equal(state.playerHand.length, 3);
  assert.equal(state.playerReserve.length, 3);
  assert.equal(canEndPhase(state), false);

  const wCard = state.playerHand.find((c) => c.special === 'Double Attack' || c.special === 'Pierce')!;
  const sCard = state.playerHand.find((c) => c.special === 'Shield')!;
  const mCard = state.playerHand.find(
    (c) => c.special === 'Drain' || c.special === 'Heal' || c.special === 'Steal',
  )!;

  state = assignCardToRole(state, wCard.id, 'WARRIOR');
  assert.equal(state.playerSlots.WARRIOR?.id, wCard.id);
  assert.equal(canEndPhase(state), false);

  // Unassign works before phase lock
  state = unassignRoleSlot(state, 'WARRIOR');
  assert.equal(state.playerSlots.WARRIOR, null);
  state = assignCardToRole(state, wCard.id, 'WARRIOR');
  state = assignCardToRole(state, sCard.id, 'SENTINEL');
  state = assignCardToRole(state, mCard.id, 'MAGE');
  assert.equal(canEndPhase(state), true);

  const locked = endPlanningPhase(state);
  assert.equal(locked.phase, 'REVEAL');
  assert.ok(locked.pendingPlayerFormation);
  assert.ok(locked.pendingOpponentFormation);
  // Active hand emptied on lock; reserve still holds remaining 3 cards
  assert.equal(locked.playerHand.length, 0);
  assert.equal(locked.playerReserve.length, 3);

  const clashed = resolveFormationClash(locked);
  const next = advanceAfterClash(clashed);
  assert.equal(next.turn, 2);
  assert.equal(next.phase, 'PLANNING');
  // Deployed card NEVER returns to hand
  assert.equal(next.playerHand.some((c) => c.id === wCard.id), false);
  // Auto-drawn from Reserve back up to strictly <= 3 cards in active hand!
  assert.ok(next.playerHand.length <= 3);
  assert.equal(next.playerHand.length, Math.min(3, 6 - next.playerGraveyard.length));
});

test('1v1 clash math enforces Damage = max(0, ATK - DEF) and floor(ATK/2) breakthrough on Sentinel death', () => {
  let state = createInitialColiseumState('Aggressive', INITIAL_DECK, { mode: '1v1' });
  state = endPlanningPhase(state, { allowAutoFill: true });

  // Case A: Equal/lower ATK vs Sentinel DEF yields 0 Sentinel damage
  const blockedForm = {
    ...state.pendingPlayerFormation!,
    WARRIOR: { ...state.pendingPlayerFormation!.WARRIOR, atk: 2, special: 'Double Attack' as const, penaltyTag: undefined },
    SENTINEL: { ...state.pendingPlayerFormation!.SENTINEL, currentHp: 8, def: 4, penaltyTag: undefined },
  };
  const highDefOppForm = {
    ...state.pendingOpponentFormation!,
    SENTINEL: { ...state.pendingOpponentFormation!.SENTINEL, currentHp: 9, def: 12, penaltyTag: undefined },
    WARRIOR: { ...state.pendingOpponentFormation!.WARRIOR, atk: 2, special: 'Double Attack' as const, penaltyTag: undefined },
  };
  const zeroDmgClash = resolveFormationClash({
    ...state,
    pendingPlayerFormation: blockedForm,
    pendingOpponentFormation: highDefOppForm,
  });
  assert.equal(zeroDmgClash.lastClash?.playerWarriorVsOppSentinel.damageToSentinel, 0);

  // Case B: Fragile Sentinel shatters -> floor(ATK/2) breakthrough to exposed Mage & Core
  const pForm = {
    ...state.pendingPlayerFormation!,
    WARRIOR: { ...state.pendingPlayerFormation!.WARRIOR, atk: 8, special: 'Pierce' as const, penaltyTag: undefined },
    SENTINEL: { ...state.pendingPlayerFormation!.SENTINEL, currentHp: 2, def: 1 },
  };
  const oForm = {
    ...state.pendingOpponentFormation!,
    WARRIOR: { ...state.pendingOpponentFormation!.WARRIOR, atk: 8, special: 'Pierce' as const, penaltyTag: undefined },
    SENTINEL: { ...state.pendingOpponentFormation!.SENTINEL, currentHp: 2, def: 1 },
  };
  const clashed = resolveFormationClash({
    ...state,
    pendingPlayerFormation: pForm,
    pendingOpponentFormation: oForm,
  });
  const breakdown = clashed.lastClash!.playerWarriorVsOppSentinel;
  assert.equal(breakdown.sentinelShattered, true);
  assert.equal(breakdown.breakthroughToMage, Math.floor(breakdown.finalAtk / 2));
  assert.equal(breakdown.breakthroughToCore, Math.floor(breakdown.finalAtk / 2));
  assert.equal(clashed.playerSlots.SENTINEL, null);
  assert.equal(clashed.opponentSlots.SENTINEL, null);
  assert.ok(clashed.playerGraveyard.length >= 1);
  assert.ok(clashed.opponentGraveyard.length >= 1);
  assert.match(clashed.playerGraveyard[0]!.causeOfDeath, /Shattered by/);

  if (!clashed.lastClash?.playerFormation.MAGE.defeated) {
    assert.ok(clashed.lastClash?.playerFormation.MAGE.statusTags?.includes('EXPOSED'));
  }

  const next = advanceAfterClash(clashed);
  assert.equal(next.playerSlotsLocked.SENTINEL, false);
  assert.equal(next.playerSlots.SENTINEL, null);
});

test('2v2 Twin Vessel Command pre-match coin flip (HEADS/TAILS & Auto-Choose) assigns Leader/Partner with 3-hand + 3-reserve', () => {
  const initial2v2 = createInitialColiseumState('Balanced', INITIAL_DECK, { mode: '2v2' });
  assert.equal(initial2v2.mode, '2v2');
  assert.equal(initial2v2.phase, 'PRE_MATCH');
  assert.equal(initial2v2.playerHp, 12);
  assert.equal(initial2v2.opponentHp, 12);
  assert.equal(initial2v2.playerHand.length, 3);
  assert.equal(initial2v2.playerReserve.length, 3);
  assert.equal(initial2v2.partnerHand.length, 3);
  assert.equal(initial2v2.partnerReserve.length, 3);

  // Calling HEADS & landing HEADS -> PLAYER leads
  const headsWin = resolvePreMatchCoinFlip(initial2v2, {
    call: 'HEADS',
    coinResult: 'HEADS',
  });
  assert.equal(headsWin.phase, 'PLANNING');
  assert.equal(headsWin.leaderSide, 'PLAYER');
  assert.equal(headsWin.leaderDecision?.coinCall, 'HEADS');
  assert.equal(headsWin.leaderDecision?.coinResult, 'HEADS');

  // Calling HEADS & landing TAILS -> PARTNER leads
  const afterFlip = resolvePreMatchCoinFlip(initial2v2, {
    call: 'HEADS',
    coinResult: 'TAILS',
  });
  assert.equal(afterFlip.phase, 'PLANNING');
  assert.equal(afterFlip.leaderSide, 'PARTNER');
  const bannerPartner = getLeaderRoleBanner(afterFlip);
  assert.equal(bannerPartner.leaderText, 'LEADER: @Kael — COMMANDER');
  assert.equal(bannerPartner.partnerText, 'PARTNER: @SungJin — TACTICIAN');

  // Auto-choose resolves cleanly to PLANNING
  const autoChosen = resolvePreMatchCoinFlip(initial2v2, { autoChoose: true });
  assert.equal(autoChosen.phase, 'PLANNING');
  assert.equal(autoChosen.leaderDecision?.method, 'AUTO_CHOOSE');

  // 1-Card Clash resolves cleanly
  const afterClaim = resolveClaimLeadershipClash(initial2v2, { bothClaim: true });
  assert.equal(afterClaim.phase, 'PLANNING');
  assert.equal(afterClaim.leaderDecision?.method, 'CLAIM_CLASH');
});

test('2v2 Partner Offer applies Tactician Resonance, allows Keep/Replace, Swap Leader after Turn 2, and calculates RP rewards', () => {
  let state = createInitialColiseumState('Aggressive', INITIAL_DECK, {
    mode: '2v2',
    playerRank: 'E',
    playerWinStreak: 0,
  });
  state = resolvePreMatchCoinFlip(state, { forceWinner: 'PLAYER' });

  state = sendStrategyPing(state, 'ALL_IN_WARRIOR');
  assert.ok(state.activePings.includes('ALL_IN_WARRIOR'));

  const partnerMage = state.partnerHand.find((c) => c.special === 'Heal') ?? state.partnerHand[0]!;
  state = offerPartnerCard(state, partnerMage.id, 'MAGE');
  assert.equal(state.partnerOffer?.card.id, partnerMage.id);

  state = acceptPartnerOffer(state);
  assert.equal(state.partnerOffer?.accepted, true);
  assert.equal(state.playerSlots.MAGE?.id, partnerMage.id);
  assert.equal(state.resonanceSlotsThisTurn.MAGE, true);

  state = endPlanningPhase(state, { allowAutoFill: true });
  assert.equal(state.phase, 'REVEAL');

  const clashed1 = resolveFormationClash(state);
  assert.equal(clashed1.lastClash?.resonanceTriggered, true);
  assert.ok(clashed1.lastClash?.triggeredEffects.some((e) => e.badge === 'RESONANCE +1'));

  const turn2 = advanceAfterClash(clashed1);
  assert.equal(turn2.turn, 2);
  assert.equal(turn2.canSwapLeader, false);
  const freshCard = turn2.playerHand[0]!;
  const replaced = assignCardToRole(turn2, freshCard.id, 'WARRIOR');
  assert.equal(replaced.playerSlots.WARRIOR?.id, freshCard.id);

  const clashed2 = resolveFormationClash(endPlanningPhase(replaced, { allowAutoFill: true }));
  const turn3 = advanceAfterClash(clashed2);
  assert.equal(turn3.turn, 3);
  assert.equal(turn3.canSwapLeader, true);

  const swapped = swapLeaderAfterTurn2(turn3);
  assert.equal(swapped.leaderSide, 'PARTNER');
  assert.equal(swapped.canSwapLeader, false);

  // Victory as E-Rank vs B-Rank in 2v2: +35 Upset + 10 2v2 bonus = +45 RP
  const ended = advanceAfterClash({
    ...clashed2,
    opponentHp: 0,
    playerHp: 8,
  });
  assert.equal(ended.phase, 'DUEL_END');
  assert.equal(ended.winner, 'PLAYER');
  assert.equal(ended.rpReward, 45);
  assert.equal(ended.mvpBonusCores, 10);

  // Loss vs higher-rank B-Rank duo deducts -10 RP
  const lost = advanceAfterClash({
    ...clashed2,
    playerHp: 0,
    opponentHp: 6,
  });
  assert.equal(lost.phase, 'DUEL_END');
  assert.equal(lost.winner, 'OPPONENT');
  assert.equal(lost.rpReward, -10);

  // Draw yields 0 RP
  const drawMatch = advanceAfterClash({
    ...clashed2,
    turn: 4,
    playerHp: 5,
    opponentHp: 5,
  });
  assert.equal(drawMatch.phase, 'DUEL_END');
  assert.equal(drawMatch.winner, 'DRAW');
  assert.equal(drawMatch.rpReward, 0);
});

test('Final Ascension Trial pits player vs @FirstShadow and ARISE extraction works cleanly', () => {
  const trialState = createInitialColiseumState('Aggressive', INITIAL_DECK, {
    mode: '1v1',
    playerRank: 'S',
    isFinalTrial: true,
  });
  assert.equal(trialState.opponentName, '@FirstShadow');
  assert.equal(trialState.opponentRank, 'ASCENDED');

  let state = createInitialColiseumState('Aggressive', INITIAL_DECK, { shadowMonarchLevel: 1 });
  state = { ...state, turn: 3, playerHp: 3, opponentHp: 2 };
  state = endPlanningPhase(state, { allowAutoFill: true });
  const clashed = resolveFormationClash(state);
  assert.equal(clashed.lastClash?.escalationActive, true);
  assert.equal(clashed.lastClash?.playerAwakened, true);
  assert.equal(clashed.lastClash?.opponentAwakened, true);

  // Without destroyed enemy cards, Sovereign's Echo yields null
  const noKillEnd = advanceAfterClash(
    { ...clashed, opponentHp: 0, playerHp: 5, opponentGraveyard: [] },
    { sovereignsEchoEquipped: true },
  );
  assert.equal(noKillEnd.extractedShadow, null);

  // With a destroyed non-Shadow enemy in opponentGraveyard + Sovereign's Echo equipped -> extracts 0.8x monochrome shadow
  const defeatedEnemy = clashed.lastClash!.opponentFormation.SENTINEL;
  const ended = advanceAfterClash(
    {
      ...clashed,
      opponentHp: 0,
      playerHp: 5,
      opponentGraveyard: [
        {
          card: defeatedEnemy,
          role: 'SENTINEL',
          turnLost: 3,
          causeOfDeath: 'Shattered',
        },
      ],
    },
    { sovereignsEchoEquipped: true, randomRoll: 0.2 },
  );
  assert.equal(ended.phase, 'DUEL_END');
  assert.equal(ended.winner, 'PLAYER');
  assert.ok(ended.extractedShadow);
  assert.equal(ended.extractedShadow.rarity, 'SHADOW');
  assert.equal(ended.extractedShadow.penaltyTag, 'FROZEN -20%');
  assert.equal(ended.extractedShadow.sourceCardId, defeatedEnemy.id);
  assert.equal(ended.extractedShadow.atk, Math.max(1, Math.floor(defeatedEnemy.atk * 0.8)));
  assert.equal(ended.extractedShadow.def, Math.max(1, Math.floor(defeatedEnemy.def * 0.8)));
  assert.equal(ended.extractedShadow.hp, Math.max(1, Math.floor(defeatedEnemy.maxHp * 0.8)));

  // Unique per original card ID: cannot extract the same source card again
  const duplicateGuardEnd = advanceAfterClash(
    {
      ...clashed,
      opponentHp: 0,
      playerHp: 5,
      opponentGraveyard: [
        { card: defeatedEnemy, role: 'SENTINEL', turnLost: 3, causeOfDeath: 'Shattered' },
      ],
    },
    { sovereignsEchoEquipped: true, existingShadowSourceIds: [defeatedEnemy.id] },
  );
  assert.equal(duplicateGuardEnd.extractedShadow, null);

  const shatter = triggerAriseShatter(ended);
  assert.equal(shatter.phase, 'ARISE_SHATTER');
  const extracted = completeAriseExtraction(shatter);
  assert.equal(extracted.phase, 'ARISE_EXTRACTED');
});

test('Shadow cards match any role once per duel, Common/Rare suppress specials, and Mythic penalties trigger', () => {
  const shadowWildcard = {
    ...buildPlayerArenaHand(INITIAL_DECK)[0]!,
    id: 'shadow-wild-1',
    rarity: 'SHADOW' as const,
    special: 'Double Attack' as const,
  };
  assert.equal(doesCardMatchRole(shadowWildcard, 'WARRIOR'), true);
  assert.equal(doesCardMatchRole(shadowWildcard, 'SENTINEL'), true);
  assert.equal(doesCardMatchRole(shadowWildcard, 'MAGE'), true);

  // Common Sentinel has no special shield bonus; Mythic Drain triggers Recoil -1 Core penalty
  let state = createInitialColiseumState('Balanced', INITIAL_DECK, { mode: '1v1' });
  state = endPlanningPhase(state, { allowAutoFill: true });
  const basePlayerForm = state.pendingPlayerFormation!;
  const baseOppForm = state.pendingOpponentFormation!;

  const clashed = resolveFormationClash({
    ...state,
    pendingPlayerFormation: {
      WARRIOR: { ...basePlayerForm.WARRIOR, rarity: 'COMMON', special: 'Double Attack', penaltyTag: undefined },
      SENTINEL: { ...basePlayerForm.SENTINEL, rarity: 'RARE', special: 'Shield', penaltyTag: undefined },
      MAGE: {
        ...basePlayerForm.MAGE,
        rarity: 'MYTHIC',
        special: 'Drain',
        mythicPenalty: 'Recoil -1 Core',
        penaltyTag: undefined,
      },
    },
    pendingOpponentFormation: {
      WARRIOR: { ...baseOppForm.WARRIOR, rarity: 'COMMON', special: 'Pierce', penaltyTag: undefined },
      SENTINEL: { ...baseOppForm.SENTINEL, rarity: 'RARE', special: 'Shield', penaltyTag: undefined },
      MAGE: { ...baseOppForm.MAGE, rarity: 'COMMON', special: 'Heal', penaltyTag: undefined },
    },
  });

  // Rare Shield did NOT grant shield; Mythic Recoil badge fired
  assert.equal(clashed.lastClash?.playerShieldGranted, 0);
  assert.ok(clashed.lastClash?.triggeredEffects.some((e) => e.badge === 'MYTHIC TOLL'));
});

test('Shadow extraction chance honors upset multiplier and Shadow Monarch skill bonus', () => {
  assert.equal(calculateShadowExtractionChance({ upsetBonus: false, shadowMonarchLevel: 0, turn: 1 }), 12);
  assert.equal(calculateShadowExtractionChance({ upsetBonus: true, shadowMonarchLevel: 0, turn: 1 }), 18);
  assert.equal(calculateShadowExtractionChance({ upsetBonus: true, shadowMonarchLevel: 3, turn: 1 }), 33);
});
