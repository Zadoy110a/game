imp ort React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import PlayingCard from './PlayingCard.jsx';
import PlayerSeat from './PlayerSeat.jsx';
import RulesModal from './RulesModal.jsx';
import LobbyScreen from './LobbyScreen.jsx';
import FriendsRoomModal from './FriendsRoomModal.jsx';
import MultiplayerKaeng from './MultiplayerKaeng.jsx';
import KaengSweepOverlay from './KaengSweepOverlay.jsx';
import TycoonModal from './TycoonModal.jsx';
import {
  IconCrown,
  IconChip,
  IconSound,
  IconHelp,
  IconSort,
  IconTrophy,
  IconLock,
} from './Icons.jsx';
import {
  createDeck,
  shuffleDeck,
  calculateHandPoints,
  sortHand,
  getMatchingRankCards,
  evaluateShowdown,
} from '../game/deck.js';
import { decideAiPreDraw, decideAiDiscard } from '../game/ai.js';
import {
  pickRandomQuote,
  buildRoundPattern,
  dealDirectedHands,
  drawDirectedCard,
} from '../game/director.js';
import {
  LUXURY_ASSETS,
  calculateNetWorth,
  getWealthRank,
} from '../game/assetsCatalog.js';
import {
  playCardFlip,
  playCardDiscard,
  playFlow,
  playKaengCall,
  playWin,
  playLose,
  playClick,
  playDealTick,
  playShuffleRiffle,
  setSoundEnabled,
} from '../game/sound.js';
import royalTableBg from '../assets/royal-table-bg.jpg';
import dealerPrettyImg from '../assets/dealer-pretty.jpg';
import avatarBot1 from '../assets/avatar-bot-1.jpg';
import avatarBot2 from '../assets/avatar-bot-2.jpg';
import avatarBot3 from '../assets/avatar-bot-3.jpg';
import './KaengGame.css';

const DEFAULT_BOTS = [
  { id: 'bot-1', name: 'น้องแพร', avatar: 'P', avatarImg: avatarBot1, avatarTheme: 'ruby', isHuman: false },
  { id: 'bot-2', name: 'พี่ต้น', avatar: 'T', avatarImg: avatarBot2, avatarTheme: 'sapphire', isHuman: false },
  { id: 'bot-3', name: 'เจ๊มิ้นต์', avatar: 'M', avatarImg: avatarBot3, avatarTheme: 'emerald', isHuman: false },
];

const STAKE_OPTIONS = [
  { label: 'ห้องฝึกหัด', stake: 50, minCoins: 50, badge: '50', tier: 'bronze' },
  { label: 'ห้องมือใหม่', stake: 100, minCoins: 100, badge: '100', tier: 'silver' },
  { label: 'ห้องมาตรฐาน', stake: 1000, minCoins: 1000, badge: '1,000', tier: 'emerald' },
  { label: 'ห้องเซียน', stake: 10000, minCoins: 10000, badge: '10,000', tier: 'sapphire' },
  { label: 'ห้องเศรษฐี', stake: 100000, minCoins: 100000, badge: '100,000', tier: 'amethyst' },
  { label: 'ห้อง VIP', stake: 1000000, minCoins: 1000000, badge: '1,000,000', tier: 'vip', isVip: true },
];

function formatCompactCoins(val) {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const num = abs / 1_000_000;
    return `${sign}${Number.isInteger(num) ? num : num.toFixed(1)}M`;
  }
  if (abs >= 10_000) {
    const num = abs / 1_000;
    return `${sign}${Number.isInteger(num) ? num : num.toFixed(1)}K`;
  }
  return val.toLocaleString();
}

const SEAT_KEYS = ['bottom', 'left', 'top', 'right'];

function createInitialPlayers(playerName, initialCoins) {
  return [
    {
      id: 'human',
      name: playerName,
      avatar: 'VIP',
      avatarTheme: 'gold',
      isHuman: true,
      coins: initialCoins,
      hand: [],
    },
    ...DEFAULT_BOTS.map((b) => ({ ...b, coins: initialCoins, hand: [] })),
  ];
}

const STORAGE_KEY = 'royal_kaeng_profile_v1';

function loadSavedProfile(defaultCoins) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { coins: defaultCoins, ownedIds: [], equippedId: null };
    const parsed = JSON.parse(raw);
    return {
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? parsed.coins : defaultCoins,
      ownedIds: Array.isArray(parsed.ownedIds) ? parsed.ownedIds : [],
      equippedId: typeof parsed.equippedId === 'string' ? parsed.equippedId : null,
    };
  } catch {
    return { coins: defaultCoins, ownedIds: [], equippedId: null };
  }
}

export default function KaengGame({
  playerName = 'คุณ',
  initialCoins = 5000,
  defaultStake = 100,
}) {
  const initialSaved = useRef(null);
  if (!initialSaved.current) {
    initialSaved.current = loadSavedProfile(initialCoins);
  }

  // 'lobby' | 'shuffling' | 'dealing' | 'playing' | 'showdown'
  const [phase, setPhase] = useState('lobby');
  const [stake, setStake] = useState(defaultStake);
  const [roundNumber, setRoundNumber] = useState(0);
  const [players, setPlayers] = useState(() =>
    createInitialPlayers(playerName, initialSaved.current.coins)
  );
  const [ownedAssets, setOwnedAssets] = useState(() => initialSaved.current.ownedIds);
  const [equippedAssetId, setEquippedAssetId] = useState(() => initialSaved.current.equippedId);
  const [showTycoonModal, setShowTycoonModal] = useState(false);
  const [entranceAnnouncement, setEntranceAnnouncement] = useState(null);
  const [deck, setDeck] = useState([]);
  const [discardPile, setDiscardPile] = useState([]);
  const [lastDiscarder, setLastDiscarder] = useState(null);
  const [currentTurn, setCurrentTurn] = useState(0);
  const [turnStep, setTurnStep] = useState('pre_draw'); // 'pre_draw' | 'must_discard'
  const [turnCount, setTurnCount] = useState(0);
  const [selectedUids, setSelectedUids] = useState([]);
  const [newlyDrawnUid, setNewlyDrawnUid] = useState(null);
  const [sortMode, setSortMode] = useState('rank');
  const [toasts, setToasts] = useState({});
  const [showdownResult, setShowdownResult] = useState(null);
  const [soundOn, setSoundOn] = useState(true);
  const [showRules, setShowRules] = useState(false);
  const [bannerText, setBannerText] = useState('');
  const [flyingCards, setFlyingCards] = useState([]);
  const [discardInFlight, setDiscardInFlight] = useState(false);
  const [kaengShowcase, setKaengShowcase] = useState(null);
  const [companionText, setCompanionText] = useState(() => pickRandomQuote('idle'));
  const [isHouseChallengeRound, setIsHouseChallengeRound] = useState(true);
  const [lobbyError, setLobbyError] = useState('');
  const [showFriendsModal, setShowFriendsModal] = useState(false);
  const [friendsError, setFriendsError] = useState('');
  const [friendsConnecting, setFriendsConnecting] = useState(false);
  const [mpRoomState, setMpRoomState] = useState(null);
  const [mpLastEvent, setMpLastEvent] = useState(null);

  const socketRef = useRef(null);

  const toastTimersRef = useRef({});
  const bannerTimerRef = useRef(null);
  const animTimersRef = useRef([]);
  const flightCounterRef = useRef(0);
  const roundPatternRef = useRef(buildRoundPattern());
  const roundPatternIdxRef = useRef(0);

  const sayCompanion = useCallback((category) => {
    setCompanionText((prev) => pickRandomQuote(category, prev));
  }, []);

  // Gentle idle Thai encouragement cycle every 6.5s during play
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = setInterval(() => {
      sayCompanion(currentTurn === 0 ? 'humanTurn' : 'idle');
    }, 6500);
    return () => clearInterval(interval);
  }, [phase, currentTurn, sayCompanion]);

  const scheduleAnim = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    animTimersRef.current.push(id);
    return id;
  }, []);

  const clearAllAnimTimers = useCallback(() => {
    animTimersRef.current.forEach(clearTimeout);
    animTimersRef.current = [];
  }, []);

  const spawnFlyingCard = useCallback(
    ({ card = null, faceDown = false, kind, seatIndex, durationMs = 420, spreadOffset = 0 }) => {
      const id = `fly-${++flightCounterRef.current}`;
      const seatKey = SEAT_KEYS[seatIndex] || 'bottom';
      setFlyingCards((prev) => [
        ...prev,
        { id, card, faceDown, kind, seatKey, spreadOffset },
      ]);
      scheduleAnim(() => {
        setFlyingCards((prev) => prev.filter((f) => f.id !== id));
      }, durationMs + 40);
    },
    [scheduleAnim]
  );

  const showToast = useCallback((playerIdx, text, type = 'info') => {
    setToasts((prev) => ({ ...prev, [playerIdx]: { text, type } }));
    if (toastTimersRef.current[playerIdx]) {
      clearTimeout(toastTimersRef.current[playerIdx]);
    }
    toastTimersRef.current[playerIdx] = setTimeout(() => {
      setToasts((prev) => {
        const next = { ...prev };
        delete next[playerIdx];
        return next;
      });
    }, 1800);
  }, []);

  const flashBanner = useCallback((text) => {
    setBannerText(text);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setBannerText(''), 1700);
  }, []);

  useEffect(() => {
    return () => {
      Object.values(toastTimersRef.current).forEach(clearTimeout);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      clearAllAnimTimers();
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [clearAllAnimTimers]);

  const ensureSocket = useCallback(() => {
    if (socketRef.current && socketRef.current.connected) {
      return Promise.resolve(socketRef.current);
    }
    return new Promise((resolve, reject) => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      const sock = io({
        transports: ['websocket', 'polling'],
        timeout: 5000,
      });
      socketRef.current = sock;

      sock.on('room_state', (state) => {
        setMpRoomState(state);
      });
      sock.on('table_event', (evt) => {
        setMpLastEvent({ ...evt, ts: Date.now() });
      });
      sock.once('connect', () => resolve(sock));
      sock.once('connect_error', () => {
        reject(new Error('เชื่อมต่อเซิร์ฟเวอร์เล่นกับเพื่อนไม่สำเร็จ (กรุณารัน npm run server)'));
      });
    });
  }, []);

  // Persist human coins & owned luxury empire to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          coins: players[0]?.coins ?? initialCoins,
          ownedIds: ownedAssets,
          equippedId: equippedAssetId,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [players, ownedAssets, equippedAssetId, initialCoins]);

  const humanCoinsVal = players[0]?.coins ?? 0;
  const netWorth = calculateNetWorth(humanCoinsVal, ownedAssets);
  const wealthRank = getWealthRank(netWorth);
  const equippedAsset = LUXURY_ASSETS.find((a) => a.id === equippedAssetId) || null;

  const handleBuyAsset = (item) => {
    if (ownedAssets.includes(item.id) || humanCoinsVal < item.price) return;
    playWin();
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === 0 ? { ...p, coins: Math.max(0, p.coins - item.price) } : p
      )
    );
    setOwnedAssets((prev) => [...prev, item.id]);
    setEquippedAssetId(item.id);
    flashBanner(`ซื้อ "${item.flexTag}" สำเร็จ! อวดรวยบนโปรไฟล์ได้เลย`);
  };

  const handleEquipAsset = (assetId) => {
    playClick();
    setEquippedAssetId(assetId);
  };

  const handleCreateFriendsRoom = async ({ playerName: name, stake: chosenStake }) => {
    setFriendsConnecting(true);
    setFriendsError('');
    try {
      const sock = await ensureSocket();
      sock.emit(
        'create_room',
        {
          playerName: name,
          stake: chosenStake,
          initialCoins: players[0]?.coins || 5000,
          flexTag: equippedAsset?.flexTag || '',
          wealthRank: wealthRank.title,
        },
        (res) => {
          setFriendsConnecting(false);
          if (res?.ok) {
            playClick();
            setShowFriendsModal(false);
          } else {
            setFriendsError(res?.error || 'สร้างห้องไม่สำเร็จ');
          }
        }
      );
    } catch (err) {
      setFriendsConnecting(false);
      setFriendsError(err.message);
    }
  };

  const handleJoinFriendsRoom = async ({ playerName: name, code }) => {
    setFriendsConnecting(true);
    setFriendsError('');
    try {
      const sock = await ensureSocket();
      sock.emit(
        'join_room',
        {
          code,
          playerName: name,
          initialCoins: players[0]?.coins || 5000,
          flexTag: equippedAsset?.flexTag || '',
          wealthRank: wealthRank.title,
        },
        (res) => {
          setFriendsConnecting(false);
          if (res?.ok) {
            playClick();
            setShowFriendsModal(false);
          } else {
            setFriendsError(res?.error || 'เข้าห้องไม่สำเร็จ');
          }
        }
      );
    } catch (err) {
      setFriendsConnecting(false);
      setFriendsError(err.message);
    }
  };

  const handleLeaveFriendsRoom = () => {
    playClick();
    if (socketRef.current) {
      socketRef.current.emit('leave_room');
    }
    setMpRoomState(null);
    setMpLastEvent(null);
    setPhase('lobby');
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) playClick();
  };

  const refillFreeCoins = () => {
    playWin();
    const bonus = 1000;
    setPlayers((prev) =>
      prev.map((p) => (p.isHuman ? { ...p, coins: p.coins + bonus } : p))
    );
    setLobbyError('');
    flashBanner(`เติมเหรียญเริ่มต้นฟรี +${bonus.toLocaleString()}`);
  };

  const startNewRound = useCallback(
    (customStake) => {
      const activeStake = customStake ?? stake;
      const roomCfg = STAKE_OPTIONS.find((r) => r.stake === activeStake) || STAKE_OPTIONS[0];
      const currentHumanCoins = players[0]?.coins ?? 0;

      // Enforce room entry coin requirement!
      if (currentHumanCoins < roomCfg.minCoins) {
        playLose();
        setLobbyError(
          `เหรียญไม่พอสำหรับ ${roomCfg.label}! ต้องมีอย่างน้อย ${roomCfg.minCoins.toLocaleString()} เหรียญ`
        );
        // Auto-select highest affordable room if coming from showdown
        const affordable = [...STAKE_OPTIONS]
          .reverse()
          .find((r) => currentHumanCoins >= r.minCoins);
        if (affordable) setStake(affordable.stake);
        setPhase('lobby');
        return;
      }

      setLobbyError('');
      clearAllAnimTimers();
      const freshDeck = shuffleDeck(createDeck());
      const nextRound = roundNumber + 1;
      const firstStarter = roundNumber === 0 ? 0 : roundNumber % 4;

      // Determine if this round is a House Challenge round (8 in 10 cycle)
      if (roundPatternIdxRef.current >= roundPatternRef.current.length) {
        roundPatternRef.current = buildRoundPattern();
        roundPatternIdxRef.current = 0;
      }
      const houseChallenge = roundPatternRef.current[roundPatternIdxRef.current++];
      setIsHouseChallengeRound(houseChallenge);

      const { hands: directedHands, remainingDeck } = dealDirectedHands(
        freshDeck,
        houseChallenge
      );

      // Prepare 20 deal steps (5 rounds x 4 seats)
      const dealQueue = [];
      for (let c = 0; c < 5; c++) {
        for (let p = 0; p < 4; p++) {
          dealQueue.push({ playerIdx: p, card: directedHands[p][c] });
        }
      }

      // Reset table for shuffling phase: only top up bots (never auto-refill human!)
      const minBotBankroll = activeStake * 8;
      const refillBotBankroll = activeStake * 25;
      setPlayers((prev) =>
        prev.map((p) => ({
          ...p,
          coins: !p.isHuman && p.coins < minBotBankroll ? p.coins + refillBotBankroll : p.coins,
          hand: [],
        }))
      );
      setDeck(freshDeck);
      setDiscardPile([]);
      setLastDiscarder(null);
      setCurrentTurn(firstStarter);
      setTurnStep('pre_draw');
      setTurnCount(0);
      setSelectedUids([]);
      setNewlyDrawnUid(null);
      setShowdownResult(null);
      setToasts({});
      setFlyingCards([]);
      setDiscardInFlight(false);
      setKaengShowcase(null);
      setRoundNumber(nextRound);

      // Show epic floating Grand Entrance Title Banner when stepping in from the Lobby!
      if (phase === 'lobby') {
        const displayRankTitle = equippedAsset
          ? `${equippedAsset.tierInfo?.short || ''} • ${equippedAsset.title}`
          : `${wealthRank.code || ''} • ${wealthRank.title}`;
        const displayRankTier = equippedAsset ? equippedAsset.rarity : wealthRank.tier;
        setEntranceAnnouncement({
          id: Date.now(),
          rankTitle: displayRankTitle,
          rankTier: displayRankTier,
          name: players[0]?.name || playerName,
          roomLabel: roomCfg.label,
          flexSub: equippedAsset
            ? `เจ้าของ "${equippedAsset.name}" • เข้าสู่ ${roomCfg.label}`
            : `ท่านเจ้ามือผู้สร้างโต๊ะ • เสด็จเข้าสู่ ${roomCfg.label}`,
        });
        scheduleAnim(() => setEntranceAnnouncement(null), 3600);
      }

      // Phase 1: Explosive 3D Burst & Riffle Shuffling (1050ms)
      setPhase('shuffling');
      playShuffleRiffle();
      sayCompanion('idle');
      flashBanner(`ตาที่ ${nextRound} • กำลังสับไพ่...`);

      // Phase 2: Sequential 3D Card Dealing
      const SHUFFLE_MS = 1050;
      const DEAL_INTERVAL_MS = 62;

      scheduleAnim(() => {
        setPhase('dealing');
        flashBanner('กำลังแจกไพ่คนละ 5 ใบ...');

        dealQueue.forEach((step, idx) => {
          scheduleAnim(() => {
            playDealTick();
            spawnFlyingCard({
              faceDown: true,
              kind: 'deal',
              seatIndex: step.playerIdx,
              durationMs: 360,
            });

            // Decrement deck count visually as each card leaves the stack
            setDeck((prevDeck) => prevDeck.slice(0, Math.max(0, prevDeck.length - 1)));

            // Card lands in player's hand (auto-sorted for human)
            scheduleAnim(() => {
              setPlayers((prevPlayers) =>
                prevPlayers.map((pl, pIdx) => {
                  if (pIdx !== step.playerIdx) return pl;
                  const nextHand = [...pl.hand, step.card];
                  return {
                    ...pl,
                    hand: pl.isHuman ? sortHand(nextHand, sortMode) : nextHand,
                  };
                })
              );
            }, 220);
          }, idx * DEAL_INTERVAL_MS);
        });

        // Phase 3: Enter Playing state right after final card lands
        const totalDealDuration = dealQueue.length * DEAL_INTERVAL_MS + 340;
        scheduleAnim(() => {
          setDeck(remainingDeck);
          setPhase('playing');
          sayCompanion(firstStarter === 0 ? 'humanTurn' : 'idle');
          flashBanner(`เริ่มตาที่ ${nextRound}!`);
        }, totalDealDuration);
      }, SHUFFLE_MS);
    },
    [phase, wealthRank, equippedAsset, playerName, players, clearAllAnimTimers, stake, roundNumber, sortMode, flashBanner, scheduleAnim, spawnFlyingCard, sayCompanion]
  );

  const triggerShowdown = useCallback(
    (currentPlayers, callerIdx, isEmptyHandWin = false) => {
      const result = evaluateShowdown(currentPlayers, callerIdx, stake, isEmptyHandWin);
      setPlayers((prev) =>
        prev.map((p, idx) => ({
          ...p,
          coins: Math.max(0, p.coins + result.deltas[idx]),
        }))
      );
      setShowdownResult(result);
      setPhase('showdown');
      setSelectedUids([]);
      setNewlyDrawnUid(null);

      if (result.winnerIndices.includes(0)) {
        playWin();
        sayCompanion('win');
      } else {
        playLose();
        sayCompanion('lose');
      }
    },
    [stake, sayCompanion]
  );

  const executeDraw = useCallback(
    (playerIdx) => {
      if (deck.length === 0) {
        triggerShowdown(players, null, false);
        return;
      }

      const { drawnCard, nextDeck } = drawDirectedCard(
        deck,
        playerIdx,
        isHouseChallengeRound
      );

      spawnFlyingCard({
        faceDown: true,
        kind: 'draw',
        seatIndex: playerIdx,
        durationMs: 360,
      });

      const updatedPlayers = players.map((p, idx) => {
        if (idx !== playerIdx) return p;
        const nextHand = [...p.hand, drawnCard];
        return {
          ...p,
          hand: p.isHuman ? sortHand(nextHand, sortMode) : nextHand,
        };
      });

      setDeck(nextDeck);
      setPlayers(updatedPlayers);
      setTurnStep('must_discard');
      playCardFlip();
      showToast(playerIdx, 'จั่วไพ่', 'info');

      if (playerIdx === 0) {
        setSelectedUids([drawnCard.uid]);
        setNewlyDrawnUid(drawnCard.uid);
        sayCompanion(drawnCard.points >= 8 ? 'drawHigh' : 'drawLow');
      }
    },
    [deck, players, sortMode, isHouseChallengeRound, showToast, triggerShowdown, spawnFlyingCard, sayCompanion]
  );

  const launchDiscardFlight = useCallback(
    (playerIdx, cardsToThrow) => {
      setDiscardInFlight(true);
      cardsToThrow.forEach((card, i) => {
        const spreadOffset = (i - (cardsToThrow.length - 1) / 2) * 18;
        scheduleAnim(() => {
          spawnFlyingCard({
            card,
            faceDown: false,
            kind: 'discard',
            seatIndex: playerIdx,
            durationMs: 440,
            spreadOffset,
          });
        }, i * 55);
      });

      const totalFlightMs = (cardsToThrow.length - 1) * 55 + 370;
      scheduleAnim(() => {
        setDiscardInFlight(false);
      }, totalFlightMs);
    },
    [scheduleAnim, spawnFlyingCard]
  );

  const executeDiscard = useCallback(
    (playerIdx, cardsToDiscard) => {
      if (!cardsToDiscard || cardsToDiscard.length === 0) return;

      const discardUidSet = new Set(cardsToDiscard.map((c) => c.uid));
      const updatedPlayers = players.map((p, idx) => {
        if (idx !== playerIdx) return p;
        const remaining = p.hand.filter((c) => !discardUidSet.has(c.uid));
        return {
          ...p,
          hand: p.isHuman ? sortHand(remaining, sortMode) : remaining,
        };
      });

      const nextDiscardPile = [...discardPile, ...cardsToDiscard];
      const rankLabel = cardsToDiscard[0].label;
      const countText =
        cardsToDiscard.length === 1
          ? `ทิ้ง ${rankLabel}`
          : cardsToDiscard.length === 2
            ? `ทิ้งคู่ ${rankLabel}`
            : cardsToDiscard.length === 3
              ? `ทิ้งตอง ${rankLabel}`
              : `ทิ้งโฟร์ ${rankLabel}`;

      launchDiscardFlight(playerIdx, cardsToDiscard);

      setPlayers(updatedPlayers);
      setDiscardPile(nextDiscardPile);
      setLastDiscarder(playerIdx);
      setSelectedUids([]);
      setNewlyDrawnUid(null);
      playCardDiscard();
      showToast(playerIdx, countText, cardsToDiscard.length > 1 ? 'combo' : 'info');

      if (updatedPlayers[playerIdx].hand.length === 0) {
        scheduleAnim(() => triggerShowdown(updatedPlayers, playerIdx, true), 420);
        return;
      }

      if (deck.length === 0) {
        scheduleAnim(() => triggerShowdown(updatedPlayers, null, false), 420);
        return;
      }

      setCurrentTurn((playerIdx + 1) % 4);
      setTurnStep('pre_draw');
      setTurnCount((c) => c + 1);
    },
    [
      players,
      discardPile,
      deck.length,
      sortMode,
      showToast,
      triggerShowdown,
      launchDiscardFlight,
      scheduleAnim,
    ]
  );

  const executeFlow = useCallback(
    (playerIdx, matchingCards) => {
      if (!matchingCards || matchingCards.length === 0) return;

      const flowBonus = Math.max(25, Math.floor(stake / 2)) * matchingCards.length;
      const discardUidSet = new Set(matchingCards.map((c) => c.uid));

      const updatedPlayers = players.map((p, idx) => {
        let nextCoins = p.coins;
        if (idx === playerIdx) {
          nextCoins += flowBonus;
        } else if (idx === lastDiscarder) {
          nextCoins = Math.max(0, nextCoins - flowBonus);
        }
        return {
          ...p,
          coins: nextCoins,
          hand:
            idx === playerIdx
              ? p.isHuman
                ? sortHand(
                  p.hand.filter((c) => !discardUidSet.has(c.uid)),
                  sortMode
                )
                : p.hand.filter((c) => !discardUidSet.has(c.uid))
              : p.hand,
        };
      });

      const nextDiscardPile = [...discardPile, ...matchingCards];
      launchDiscardFlight(playerIdx, matchingCards);

      setPlayers(updatedPlayers);
      setDiscardPile(nextDiscardPile);
      setLastDiscarder(playerIdx);
      setSelectedUids([]);
      setNewlyDrawnUid(null);
      playFlow();
      showToast(playerIdx, `ไหล ${matchingCards[0].label} +${flowBonus}`, 'flow');
      flashBanner(`${players[playerIdx].name} ไหลตาม ${matchingCards[0].label} (+${flowBonus})`);
      if (playerIdx === 0) sayCompanion('flow');

      if (updatedPlayers[playerIdx].hand.length === 0) {
        scheduleAnim(() => triggerShowdown(updatedPlayers, playerIdx, true), 420);
        return;
      }

      setCurrentTurn((playerIdx + 1) % 4);
      setTurnStep('pre_draw');
      setTurnCount((c) => c + 1);
    },
    [
      players,
      stake,
      lastDiscarder,
      discardPile,
      sortMode,
      showToast,
      flashBanner,
      triggerShowdown,
      launchDiscardFlight,
      scheduleAnim,
    ]
  );

  const executeKaeng = useCallback(
    (playerIdx) => {
      const caller = players[playerIdx];
      const sortedCallerCards = sortHand(caller.hand, 'rank');
      playKaengCall();
      showToast(playerIdx, 'แคง!!', 'kaeng');
      flashBanner(`${caller.name} ประกาศ แคง!! เปิดไพ่ทั้งโต๊ะ`);
      setKaengShowcase({
        callerName: caller.name,
        cards: sortedCallerCards,
        points: calculateHandPoints(sortedCallerCards),
      });
      scheduleAnim(() => {
        setKaengShowcase(null);
        triggerShowdown(players, playerIdx, false);
      }, 2600);
    },
    [players, showToast, flashBanner, triggerShowdown, scheduleAnim]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const activePlayer = players[currentTurn];
    if (!activePlayer || activePlayer.isHuman) return;

    const topDiscard = discardPile.length > 0 ? discardPile[discardPile.length - 1] : null;
    const canFlowHere = topDiscard && lastDiscarder !== currentTurn;

    if (turnStep === 'pre_draw') {
      const timer = setTimeout(() => {
        const decision = decideAiPreDraw(
          activePlayer.hand,
          canFlowHere ? topDiscard : null,
          deck.length,
          turnCount
        );
        if (decision.action === 'flow') {
          executeFlow(currentTurn, decision.cards);
        } else if (decision.action === 'kaeng') {
          executeKaeng(currentTurn);
        } else {
          executeDraw(currentTurn);
        }
      }, 950);
      return () => clearTimeout(timer);
    }

    if (turnStep === 'must_discard') {
      const timer = setTimeout(() => {
        const cardsToDrop = decideAiDiscard(activePlayer.hand);
        executeDiscard(currentTurn, cardsToDrop);
      }, 850);
      return () => clearTimeout(timer);
    }
  }, [
    phase,
    currentTurn,
    turnStep,
    players,
    discardPile,
    lastDiscarder,
    deck.length,
    turnCount,
    executeDraw,
    executeDiscard,
    executeFlow,
    executeKaeng,
  ]);

  const human = players[0];
  const humanPoints = calculateHandPoints(human.hand);
  const topDiscard = discardPile.length > 0 ? discardPile[discardPile.length - 1] : null;
  const isHumanTurn = phase === 'playing' && currentTurn === 0;
  const flowMatches =
    isHumanTurn && turnStep === 'pre_draw' && topDiscard && lastDiscarder !== 0
      ? getMatchingRankCards(human.hand, topDiscard.rank)
      : [];
  const flowMatchUidSet = new Set(flowMatches.map((c) => c.uid));

  const handleCardClick = (card) => {
    if (phase !== 'playing') return;
    playClick();

    if (isHumanTurn && turnStep === 'pre_draw' && flowMatchUidSet.has(card.uid)) {
      executeFlow(0, flowMatches);
      return;
    }

    if (!isHumanTurn || turnStep !== 'must_discard') return;

    setSelectedUids((prev) => {
      if (prev.includes(card.uid)) {
        return prev.filter((id) => id !== card.uid);
      }
      if (prev.length > 0) {
        const firstCard = human.hand.find((c) => c.uid === prev[0]);
        if (firstCard && firstCard.rank === card.rank) {
          return [...prev, card.uid];
        }
      }
      return [card.uid];
    });
  };

  const handleCardDoubleClick = (card) => {
    if (!isHumanTurn || turnStep !== 'must_discard') return;
    executeDiscard(0, [card]);
  };

  const handleHumanDiscardClick = () => {
    if (!isHumanTurn || turnStep !== 'must_discard' || selectedUids.length === 0) return;
    const chosen = human.hand.filter((c) => selectedUids.includes(c.uid));
    executeDiscard(0, chosen);
  };

  const handleToggleSort = () => {
    playClick();
    const nextMode = sortMode === 'rank' ? 'suit' : 'rank';
    setSortMode(nextMode);
    setPlayers((prev) =>
      prev.map((p, idx) => (idx === 0 ? { ...p, hand: sortHand(p.hand, nextMode) } : p))
    );
  };

  const statusHint = (() => {
    if (phase === 'lobby') return 'เลือกห้องแล้วกดเริ่มเกมได้เลย';
    if (phase === 'shuffling') return 'กำลังสับไพ่...';
    if (phase === 'dealing') return 'กำลังแจกไพ่ให้ผู้เล่นทั้ง 4 คน...';
    if (phase === 'showdown') return showdownResult?.title || 'จบตาแล้ว';
    if (!isHumanTurn) return `ถึงตาของ ${players[currentTurn]?.name}...`;
    if (turnStep === 'pre_draw') {
      if (flowMatches.length > 0) {
        return `ไหลตาม ${topDiscard.label} ได้ หรือกด จั่วไพ่ / แคง!`;
      }
      return 'ตาคุณ — กด "จั่วไพ่" หรือ "แคง!" หากแต้มน้อย';
    }
    return 'เลือกไพ่ที่ต้องการทิ้ง (เลือกเลขซ้ำหลายใบเพื่อทิ้งคู่/ตองได้)';
  })();

  const activeRoom = STAKE_OPTIONS.find((r) => r.stake === stake) || STAKE_OPTIONS[1];

  // Active Friends Multiplayer Room (2–8 Players)
  if (mpRoomState && socketRef.current) {
    return (
      <>
        <MultiplayerKaeng
          socket={socketRef.current}
          roomState={mpRoomState}
          lastEvent={mpLastEvent}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onOpenRules={() => {
            playClick();
            setShowRules(true);
          }}
          onLeaveRoom={handleLeaveFriendsRoom}
        />
        {showTycoonModal && (
          <TycoonModal
            playerName={human.name}
            coins={human.coins}
            ownedIds={ownedAssets}
            equippedId={equippedAssetId}
            onBuyAsset={handleBuyAsset}
            onEquipAsset={handleEquipAsset}
            onClose={() => setShowTycoonModal(false)}
          />
        )}
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </>
    );
  }

  // Dedicated Full-Screen Animated Royal Palace Lobby
  if (phase === 'lobby') {
    return (
      <>
        <LobbyScreen
          rooms={STAKE_OPTIONS}
          selectedStake={stake}
          humanCoins={human.coins}
          wealthRank={wealthRank}
          equippedAsset={equippedAsset}
          ownedCount={ownedAssets.length}
          soundOn={soundOn}
          lobbyError={lobbyError}
          formatCompactCoins={formatCompactCoins}
          onSelectRoom={(room, isLocked) => {
            if (isLocked) {
              playLose();
              setLobbyError(
                `${room.label} ต้องมีอย่างน้อย ${room.minCoins.toLocaleString()} เหรียญ (ตอนนี้คุณมี ${human.coins.toLocaleString()})`
              );
              return;
            }
            playClick();
            setLobbyError('');
            setStake(room.stake);
          }}
          onStartGame={(chosenStake) => startNewRound(chosenStake)}
          onOpenFriendsModal={() => {
            playClick();
            setFriendsError('');
            setShowFriendsModal(true);
          }}
          onOpenTycoonModal={() => {
            playClick();
            setShowTycoonModal(true);
          }}
          onToggleSound={toggleSound}
          onOpenRules={() => {
            playClick();
            setShowRules(true);
          }}
          onRefillFreeCoins={refillFreeCoins}
        />
        {showTycoonModal && (
          <TycoonModal
            playerName={human.name}
            coins={human.coins}
            ownedIds={ownedAssets}
            equippedId={equippedAssetId}
            onBuyAsset={handleBuyAsset}
            onEquipAsset={handleEquipAsset}
            onClose={() => setShowTycoonModal(false)}
          />
        )}
        {showFriendsModal && (
          <FriendsRoomModal
            rooms={STAKE_OPTIONS}
            defaultName={playerName}
            onClose={() => setShowFriendsModal(false)}
            onCreateRoom={handleCreateFriendsRoom}
            onJoinRoom={handleJoinFriendsRoom}
            errorText={friendsError}
            isConnecting={friendsConnecting}
          />
        )}
        {showTycoonModal && (
          <TycoonModal
            playerName={human.name}
            coins={human.coins}
            ownedIds={ownedAssets}
            equippedId={equippedAssetId}
            onBuyAsset={handleBuyAsset}
            onEquipAsset={handleEquipAsset}
            onClose={() => setShowTycoonModal(false)}
          />
        )}
        {showRules && <RulesModal onClose={() => setShowRules(false)} />}
      </>
    );
  }

  return (
    <div
      className="rk-shell"
      style={{ backgroundImage: `url(${royalTableBg})` }}
    >
      <div className="rk-shell-vignette" />
      {/* Top HUD Bar */}
      <header className="rk-topbar">
        <div className="rk-brand">
          <span className="rk-brand-crown">
            <IconCrown size={24} />
          </span>
          <div>
            <div className="rk-brand-title">ROYAL KAENG</div>
            <div className="rk-brand-sub">
              {activeRoom.label} • เดิมพัน {activeRoom.badge}
            </div>
          </div>
        </div>

        <div className="rk-topbar-center">
          <div className="rk-status-pill">{statusHint}</div>
        </div>

        <div className="rk-topbar-actions">
          <button
            className="rk-tycoon-trigger"
            onClick={() => {
              playClick();
              setShowTycoonModal(true);
            }}
            title="ซื้อที่ดินไทย รถหรู บ้าน อวดรวย"
          >
            <IconCrown size={15} />
            <span>อวดรวย ({ownedAssets.length})</span>
          </button>
          <div className="rk-coin-wallet">
            <IconChip size={17} />
            <strong>{formatCompactCoins(human.coins)}</strong>
            {human.coins < 200 && (
              <button className="rk-refill-btn" onClick={refillFreeCoins} title="เติมเหรียญเริ่มต้นฟรีเมื่อเหรียญหมด">
                +ฟรี
              </button>
            )}
          </div>
          {phase !== 'lobby' && (
            <button
              className="rk-room-switch-btn"
              onClick={() => {
                playClick();
                clearAllAnimTimers();
                setPhase('lobby');
              }}
              title="เปลี่ยนห้อง"
            >
              เปลี่ยนห้อง
            </button>
          )}
          <button
            className="rk-icon-btn"
            onClick={toggleSound}
            title={soundOn ? 'ปิดเสียง' : 'เปิดเสียง'}
          >
            <IconSound on={soundOn} size={17} />
          </button>
          <button
            className="rk-icon-btn"
            onClick={() => {
              playClick();
              setShowRules(true);
            }}
            title="วิธีเล่น"
          >
            <IconHelp size={17} />
          </button>
        </div>
      </header>

      {/* Main Casino Table Area */}
      <main className="rk-stage">
        {/* Luxury 3D Chip Pot Badge (Upper-Left) */}
        <div className={`rk-table-pot-badge ${activeRoom.isVip ? 'rk-table-pot-badge--vip' : ''}`} aria-hidden="true">
          <div className="rk-pot-chips-stack">
            <IconChip size={28} />
            <IconChip size={24} />
          </div>
          <div className="rk-pot-info">
            <span className="rk-pot-label">{activeRoom.label}</span>
            <span className="rk-pot-value">{activeRoom.badge}</span>
          </div>
        </div>

        <div className="rk-table-playfield">
          {/* Opponent Seats */}
          <PlayerSeat
            player={players[1]}
            position="left"
            isActive={phase === 'playing' && currentTurn === 1}
            showCards={phase === 'showdown'}
            actionToast={toasts[1]}
            coinDelta={showdownResult?.deltas[1]}
            isWinner={showdownResult?.winnerIndices.includes(1)}
            isCaller={showdownResult?.callerIndex === 1}
          />

          <PlayerSeat
            player={players[2]}
            position="top"
            isActive={phase === 'playing' && currentTurn === 2}
            showCards={phase === 'showdown'}
            actionToast={toasts[2]}
            coinDelta={showdownResult?.deltas[2]}
            isWinner={showdownResult?.winnerIndices.includes(2)}
            isCaller={showdownResult?.callerIndex === 2}
          />

          <PlayerSeat
            player={players[3]}
            position="right"
            isActive={phase === 'playing' && currentTurn === 3}
            showCards={phase === 'showdown'}
            actionToast={toasts[3]}
            coinDelta={showdownResult?.deltas[3]}
            isWinner={showdownResult?.winnerIndices.includes(3)}
            isCaller={showdownResult?.callerIndex === 3}
          />

          {/* Explosive 3D Burst & Riffle Shuffle Rig */}
          {phase === 'shuffling' && (
            <div className="rk-shuffle-stage">
              <div className="rk-shuffle-burst rk-shuffle-burst--1">
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-burst rk-shuffle-burst--2">
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-burst rk-shuffle-burst--3">
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-burst rk-shuffle-burst--4">
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-half rk-shuffle-half--left">
                <div className="rk-deck-layer rk-deck-layer--2" />
                <div className="rk-deck-layer rk-deck-layer--1" />
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-half rk-shuffle-half--right">
                <div className="rk-deck-layer rk-deck-layer--2" />
                <div className="rk-deck-layer rk-deck-layer--1" />
                <PlayingCard faceDown size="md" />
              </div>
              <div className="rk-shuffle-label">กำลังสับไพ่...</div>
            </div>
          )}

          {/* Separated Draw Deck (Left-Center) & Discard Pile (Right-Center) */}
          {phase !== 'shuffling' && (
            <>
              <div
                className={`rk-deck-zone rk-deck-slot ${isHumanTurn && turnStep === 'pre_draw' ? 'rk-deck-slot--clickable' : ''
                  }`}
                onClick={() => {
                  if (isHumanTurn && turnStep === 'pre_draw') {
                    executeDraw(0);
                  }
                }}
              >
                {deck.length > 0 ? (
                  <div className="rk-deck-stack">
                    <div className="rk-deck-layer rk-deck-layer--3" />
                    <div className="rk-deck-layer rk-deck-layer--2" />
                    <div className="rk-deck-layer rk-deck-layer--1" />
                    <PlayingCard
                      faceDown
                      size="md"
                      interactive={isHumanTurn && turnStep === 'pre_draw'}
                    />
                  </div>
                ) : (
                  <div className="rk-empty-slot">หมดกอง</div>
                )}
                <div className="rk-pile-label">กองจั่ว ({deck.length})</div>
              </div>

              <div className="rk-discard-zone rk-discard-slot">
                {topDiscard ? (
                  <div className="rk-discard-stack">
                    {discardPile.length > 1 && (
                      <div className="rk-discard-under">
                        <PlayingCard card={discardPile[discardPile.length - 2]} size="md" />
                      </div>
                    )}
                    <div
                      className={`rk-discard-top ${discardInFlight ? 'rk-discard-top--landing' : ''
                        }`}
                    >
                      <PlayingCard card={topDiscard} size="md" />
                    </div>
                  </div>
                ) : (
                  <div className="rk-empty-slot">กองทิ้ง</div>
                )}
                <div className="rk-pile-label">
                  {topDiscard ? `กองทิ้ง • ล่าสุด ${topDiscard.label}` : 'กองทิ้ง'}
                </div>
              </div>
            </>
          )}

          {/* 3D Flying Cards Layer (Deal / Draw / Discard) */}
          <div className="rk-flight-layer" aria-hidden="true">
            {flyingCards.map((fc) => (
              <div
                key={fc.id}
                className={`rk-fly rk-fly--${fc.kind} rk-fly--${fc.seatKey}`}
                style={{ '--spread-x': `${fc.spreadOffset}px` }}
              >
                <PlayingCard card={fc.card} faceDown={fc.faceDown} size="md" />
              </div>
            ))}
          </div>

          {bannerText && <div className="rk-event-banner">{bannerText}</div>}

          {/* Floating Grand Entrance Title Announcement */}
          {entranceAnnouncement && (
            <div
              key={entranceAnnouncement.id}
              className={`rk-vip-entrance rk-vip-entrance--${entranceAnnouncement.rankTier}`}
              aria-live="polite"
            >
              <div className="rk-vip-entrance-wing rk-vip-entrance-wing--l" />
              <div className="rk-vip-entrance-core">
                <div className="rk-vip-entrance-crown">
                  <IconCrown size={22} />
                </div>
                <div className="rk-vip-entrance-text">
                  <div className="rk-vip-entrance-main">
                    <span className="rk-vip-entrance-rank">
                      【{entranceAnnouncement.rankTitle}】
                    </span>{' '}
                    <strong>{entranceAnnouncement.name}</strong> เข้าสู่โต๊ะแล้ว!
                  </div>
                  <div className="rk-vip-entrance-sub">
                    {entranceAnnouncement.flexSub}
                  </div>
                </div>
                <div className="rk-vip-entrance-sheen" />
              </div>
              <div className="rk-vip-entrance-wing rk-vip-entrance-wing--r" />
            </div>
          )}

          {/* Dramatic Hand-Sweep Kaeng Card Showcase */}
          <KaengSweepOverlay showcase={kaengShowcase} />

          {/* Showdown Result Banner */}
          {phase === 'showdown' && showdownResult && (
            <div className="rk-showdown-bar">
              <div className="rk-showdown-card">
                <div className="rk-showdown-head">
                  <span className="rk-showdown-trophy">
                    <IconTrophy size={32} />
                  </span>
                  <div>
                    <h2 className="rk-showdown-title">{showdownResult.title}</h2>
                    <p className="rk-showdown-sub">{showdownResult.subtitle}</p>
                  </div>
                </div>

                <div className="rk-showdown-scores">
                  {showdownResult.scores.map((s) => {
                    const delta = showdownResult.deltas[s.index];
                    const isWin = showdownResult.winnerIndices.includes(s.index);
                    return (
                      <div
                        key={s.id}
                        className={`rk-score-row ${isWin ? 'rk-score-row--win' : ''}`}
                      >
                        <span className="rk-score-name">
                          <span className={`rk-mini-dot rk-avatar--${players[s.index].avatarTheme}`}>
                            {players[s.index].avatarImg ? (
                              <img
                                src={players[s.index].avatarImg}
                                alt=""
                                className="rk-avatar-img"
                                draggable={false}
                              />
                            ) : (
                              players[s.index].avatar
                            )}
                          </span>
                          <span>
                            {s.name}
                            {showdownResult.callerIndex === s.index ? ' (แคง)' : ''}
                          </span>
                        </span>
                        <span className="rk-score-pts">{s.points} แต้ม</span>
                        <span
                          className={`rk-score-delta ${delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''
                            }`}
                        >
                          {delta > 0 ? `+${formatCompactCoins(delta)}` : formatCompactCoins(delta)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="rk-showdown-actions">
                  <button
                    className="rk-btn rk-btn--gold rk-btn--lg"
                    onClick={() => startNewRound()}
                  >
                    เล่นตาต่อไป
                  </button>
                  <button
                    className="rk-btn rk-btn--ghost"
                    onClick={() => {
                      playClick();
                      setPhase('lobby');
                    }}
                  >
                    เปลี่ยนห้อง
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Human Player Console (Blended Seamlessly with Table) */}
      <footer className="rk-player-dock">
        <div className="rk-human-cluster">
          <div className="rk-human-profile">
            <div className={`rk-avatar-wrap rk-avatar-wrap--lg ${isHumanTurn ? 'rk-avatar-wrap--active' : ''}`}>
              <div className="rk-avatar rk-avatar--gold">
                <span className="rk-avatar-monogram">{human.avatar}</span>
              </div>
              <span className="rk-caller-crown">
                <IconCrown size={17} />
              </span>
              {showdownResult?.winnerIndices.includes(0) && (
                <span className="rk-winner-badge">WIN</span>
              )}
            </div>
            <div className="rk-human-meta">
              <div className="rk-human-name">
                {human.name}
                <span className="rk-dealer-role-badge">เจ้ามือ</span>
                {isHumanTurn && <span className="rk-turn-tag">ตาคุณ</span>}
              </div>
              <div className="rk-human-points">
                แต้ม: <strong>{humanPoints}</strong>
                {equippedAsset ? (
                  <span className="rk-flex-mini-pill">อวด: {equippedAsset.flexTag}</span>
                ) : (
                  <span className="rk-flex-mini-pill">{wealthRank.title}</span>
                )}
              </div>
            </div>

            {toasts[0] && (
              <div className={`rk-toast rk-toast--human rk-toast--${toasts[0].type}`}>
                {toasts[0].text}
              </div>
            )}
          </div>

          {/* Cute Companion Mascot + Live Thai Cheer Bubble (Never blocks cards!) */}
          <div className="rk-companion-box">
            <div className="rk-companion-avatar">
              <img
                src={dealerPrettyImg}
                alt="ผู้ช่วยเชียร์"
                className="rk-companion-img"
                draggable={false}
              />
            </div>
            <div className="rk-companion-bubble" key={companionText}>
              {companionText}
            </div>
          </div>
        </div>

        {/* Human Hand */}
        <div className="rk-human-hand">
          {human.hand.map((card, i) => {
            const isSelected = selectedUids.includes(card.uid);
            const isFlowable = flowMatchUidSet.has(card.uid);
            const isNew = newlyDrawnUid === card.uid && isHumanTurn && turnStep === 'must_discard';
            const mid = (human.hand.length - 1) / 2;
            const fanAngle = (i - mid) * 2.2;
            const fanDrop = Math.abs(i - mid) * 2.5;
            return (
              <PlayingCard
                key={card.uid}
                card={card}
                size="lg"
                selected={isSelected}
                highlightFlow={isFlowable}
                isNew={isNew}
                interactive={isHumanTurn}
                onClick={() => handleCardClick(card)}
                onDoubleClick={() => handleCardDoubleClick(card)}
                style={{
                  zIndex: i + 1,
                  '--fan-rot': `${fanAngle}deg`,
                  '--fan-y': `${fanDrop}px`,
                }}
              />
            );
          })}
        </div>

        {/* Ornate 3D Circular Medallion Action Buttons */}
        <div className="rk-controls">
          <button
            className="rk-orb-btn rk-orb-btn--subtle"
            onClick={handleToggleSort}
            disabled={human.hand.length < 2}
            title="เรียงไพ่อัตโนมัติ (คลิกสลับเลข/ดอก)"
          >
            <IconSort size={17} />
            <span className="rk-orb-sub">{sortMode === 'rank' ? 'เลข' : 'ดอก'}</span>
          </button>

          {flowMatches.length > 0 && (
            <button
              className="rk-orb-btn rk-orb-btn--flow rk-pulse"
              onClick={() => executeFlow(0, flowMatches)}
            >
              <span className="rk-orb-main">ไหล</span>
              <span className="rk-orb-sub">{topDiscard.label} ({flowMatches.length})</span>
            </button>
          )}

          {isHumanTurn && turnStep === 'pre_draw' && (
            <>
              <button
                className="rk-orb-btn rk-orb-btn--emerald"
                onClick={() => executeDraw(0)}
              >
                <span className="rk-orb-main">จั่ว</span>
                <span className="rk-orb-sub">ไพ่</span>
              </button>
              <button
                className="rk-orb-btn rk-orb-btn--gold rk-orb-btn--lg"
                onClick={() => executeKaeng(0)}
              >
                <IconCrown size={18} />
                <span className="rk-orb-main">แคง!</span>
                <span className="rk-orb-sub">{humanPoints} แต้ม</span>
              </button>
            </>
          )}

          {isHumanTurn && turnStep === 'must_discard' && (
            <button
              className="rk-orb-btn rk-orb-btn--crimson rk-orb-btn--lg"
              disabled={selectedUids.length === 0}
              onClick={handleHumanDiscardClick}
            >
              <span className="rk-orb-main">ทิ้งไพ่</span>
              <span className="rk-orb-sub">
                {selectedUids.length > 0 ? `${selectedUids.length} ใบ` : 'เลือกไพ่'}
              </span>
            </button>
          )}

          {!isHumanTurn && phase === 'playing' && (
            <div className="rk-waiting-pill">รอคู่แข่ง...</div>
          )}

          {(phase === 'shuffling' || phase === 'dealing') && (
            <div className="rk-waiting-pill">
              {phase === 'shuffling' ? 'สับไพ่...' : 'แจกไพ่...'}
            </div>
          )}
        </div>
      </footer>

      {showTycoonModal && (
        <TycoonModal
          playerName={human.name}
          coins={human.coins}
          ownedIds={ownedAssets}
          equippedId={equippedAssetId}
          onBuyAsset={handleBuyAsset}
          onEquipAsset={handleEquipAsset}
          onClose={() => setShowTycoonModal(false)}
        />
      )}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
}
