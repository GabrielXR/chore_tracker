import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Lock,
  Unlock,
  Plus,
  Trash2,
  Edit3,
  X,
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sun,
  Sunset,
  Moon,
  CalendarDays,
  History,
  SlidersHorizontal,
  Check,
  Gift,
  DollarSign,
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION (Outside Component — Mandatory Pattern)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : null;

const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'gabriella-ohana-tracker';

// ============================================================================
// CUSTOM INLINE SVG ASSETS (Subtle Stitch Mascot & Hibiscus Point Icon)
// ============================================================================
const StitchMascot = ({ mood = 'happy', className = 'w-14 h-12' }) => {
  // mood: 'chill' (<35%), 'happy' (35-84%), 'ecstatic' (>=85%)
  return (
    <svg viewBox="0 0 80 62" fill="none" className={className} aria-hidden="true">
      {/* Left iconic ear with notch */}
      <path
        d="M25 32C14 29 5 20 3.5 11.5C3 7.5 7 6 13 9.5C17 11.8 22 16 27 21"
        fill="rgba(46, 134, 222, 0.22)"
        stroke="url(#stitchGrad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9.5 16.5L14 15.5" stroke="#21E6C1" strokeWidth="2.2" strokeLinecap="round" />

      {/* Right iconic ear with notch */}
      <path
        d="M55 32C66 29 75 20 76.5 11.5C77 7.5 73 6 67 9.5C63 11.8 58 16 53 21"
        fill="rgba(46, 134, 222, 0.22)"
        stroke="url(#stitchGrad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M70.5 16.5L66 15.5" stroke="#21E6C1" strokeWidth="2.2" strokeLinecap="round" />

      {/* Head */}
      <path
        d="M23 31C23 22 30.5 16 40 16C49.5 16 57 22 57 31C57 41 49.5 48 40 48C30.5 48 23 41 23 31Z"
        fill="rgba(46, 134, 222, 0.25)"
        stroke="url(#stitchGrad)"
        strokeWidth="2.8"
      />

      {/* Eyes based on mood */}
      {mood === 'ecstatic' ? (
        <>
          <path d="M29.5 31C30.5 28.5 34.5 28.5 35.5 31" stroke="#F7F1E3" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M44.5 31C45.5 28.5 49.5 28.5 50.5 31" stroke="#F7F1E3" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="32.5" cy="31" rx="3" ry={mood === 'chill' ? '2.4' : '3.6'} fill="#F7F1E3" />
          <ellipse cx="47.5" cy="31" rx="3" ry={mood === 'chill' ? '2.4' : '3.6'} fill="#F7F1E3" />
          <circle cx="33.3" cy="29.8" r="1.1" fill="#071E3D" />
          <circle cx="48.3" cy="29.8" r="1.1" fill="#071E3D" />
        </>
      )}

      {/* Nose */}
      <ellipse cx="40" cy="35" rx="3.5" ry="2.2" fill="#38BDF8" />

      {/* Mouth based on mood */}
      {mood === 'ecstatic' && (
        <path
          d="M33 40.5C35.5 44 44.5 44 47 40.5"
          stroke="#21E6C1"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
      {mood === 'happy' && (
        <path
          d="M35 40.5C37 42.8 43 42.8 45 40.5"
          stroke="#F7F1E3"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {mood === 'chill' && (
        <path
          d="M36.5 41.2H43.5"
          stroke="#F7F1E3"
          strokeOpacity="0.7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Sparkles when ecstatic */}
      {mood === 'ecstatic' && (
        <>
          <circle cx="15" cy="40" r="2" fill="#21E6C1" />
          <circle cx="65" cy="40" r="2" fill="#21E6C1" />
          <circle cx="40" cy="8" r="2" fill="#38BDF8" />
        </>
      )}

      <defs>
        <linearGradient id="stitchGrad" x1="4" y1="8" x2="76" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#21E6C1" />
          <stop offset="0.5" stopColor="#38BDF8" />
          <stop offset="1" stopColor="#2E86DE" />
        </linearGradient>
      </defs>
    </svg>
  );
};

const HibiscusIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 3C13.8 3 15 4.8 14.5 6.8C16.4 6 18.7 6.8 19.3 8.6C19.9 10.4 18.6 12.2 16.7 12.6C18.3 13.8 18.5 16.2 17 17.6C15.5 19 13.3 18.6 12.2 16.9C11.1 18.6 8.9 19 7.4 17.6C5.9 16.2 6.1 13.8 7.7 12.6C5.8 12.2 4.5 10.4 5.1 8.6C5.7 6.8 8 6 9.9 6.8C9.4 4.8 10.2 3 12 3Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="11.5" r="2" fill="currentColor" />
  </svg>
);

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================
const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_BLOCKS = ['Morning', 'After School', 'Evening', 'Anytime'];
const POINT_CHIPS = [5, 10, 15, 20, 25, 30, 40, 50];
const CHORE_ICONS = ['🛏️', '🪥', '📚', '🧸', '🍽️', '🌙', '🗂️', '✨', '🧺', '🧹', '🐾', '🪴', '🎒', '🎵'];

const getTodayKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getDayShort = (d = new Date()) => {
  const map = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return map[d.getDay()];
};

const formatDollars = (pts) => `$${(Math.max(0, pts) / 100).toFixed(2)}`;

const formatCountdownToCutoff = (now, cutoffTimeStr = '20:00') => {
  const [h, m] = cutoffTimeStr.split(':').map(Number);
  const cutoff = new Date(now);
  cutoff.setHours(h, m, 0, 0);
  const diffMs = cutoff.getTime() - now.getTime();
  if (diffMs <= 0) return { passed: true, label: '8:00 PM Cutoff Passed' };
  const totalMins = Math.floor(diffMs / 60000);
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return {
    passed: false,
    label: hrs > 0 ? `${hrs}h ${mins}m until 8:00 PM` : `${mins}m until 8:00 PM`,
  };
};

const isChoreScheduledForDay = (chore, dayShort, todayKey) => {
  if (chore.recurrence === 'daily') return true;
  if (chore.recurrence === 'weekly') return (chore.days || []).includes(dayShort);
  if (chore.recurrence === 'once') return !chore.oneTimeDate || chore.oneTimeDate === todayKey;
  return false;
};

// ============================================================================
// INITIAL DATA (100 pts = $1.00 · 700 pts/wk = $7.00 max/wk)
// ============================================================================
const createInitialState = () => ({
  settings: {
    pin: '1234',
    cutoffTime: '20:00',
    zeroPointFloor: true,
  },
  points: 220, // $2.20 starter balance so Gabriella sees progress right away
  lastCutoffRunDate: '',
  // Daily repeating (80 pts/day * 7 = 560 pts/wk) + Weekly repeating (140 pts/wk) = 700 pts/wk ($7.00)
  chores: [
    {
      id: 'd1',
      title: 'Make Bed',
      icon: '🛏️',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'Morning',
      points: 10,
      penaltyPoints: 5,
    },
    {
      id: 'd2',
      title: 'Brush Teeth & Get Dressed',
      icon: '🪥',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'Morning',
      points: 10,
      penaltyPoints: 5,
    },
    {
      id: 'd3',
      title: 'Homework / 15-Min Reading',
      icon: '📚',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'After School',
      points: 20,
      penaltyPoints: 10,
    },
    {
      id: 'd4',
      title: 'Tidy Room & Put Away Toys',
      icon: '🧸',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'Evening',
      points: 20,
      penaltyPoints: 10,
    },
    {
      id: 'd5',
      title: 'Clear Dinner Plate & Hamper',
      icon: '🍽️',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'Evening',
      points: 10,
      penaltyPoints: 5,
    },
    {
      id: 'd6',
      title: 'PJs & Bedtime Teeth',
      icon: '🌙',
      recurrence: 'daily',
      days: DAYS_OF_WEEK,
      timeBlock: 'Evening',
      points: 10,
      penaltyPoints: 5,
    },
    {
      id: 'w1',
      title: 'Organize Desk & Bookshelf',
      icon: '🗂️',
      recurrence: 'weekly',
      days: ['Wed'],
      timeBlock: 'Anytime',
      points: 30,
      penaltyPoints: 10,
    },
    {
      id: 'w2',
      title: 'Help Dust & Wipe Surfaces',
      icon: '✨',
      recurrence: 'weekly',
      days: ['Fri'],
      timeBlock: 'Anytime',
      points: 30,
      penaltyPoints: 10,
    },
    {
      id: 'w3',
      title: 'Deep Tidy Play Area',
      icon: '🧹',
      recurrence: 'weekly',
      days: ['Sat'],
      timeBlock: 'Anytime',
      points: 40,
      penaltyPoints: 15,
    },
    {
      id: 'w4',
      title: 'Put Away Folded Laundry',
      icon: '🧺',
      recurrence: 'weekly',
      days: ['Sun'],
      timeBlock: 'Anytime',
      points: 40,
      penaltyPoints: 15,
    },
  ],
  // Daily status map keyed by YYYY-MM-DD -> { [choreId]: { status, delta, partialPercent, note } }
  dailyProgress: {},
  // Proportional Rewards
  rewards: [
    {
      id: 'r1',
      title: '$1.00 Cash',
      subtitle: 'Instant cash-out milestone',
      cost: 100,
      icon: '💵',
    },
    {
      id: 'r2',
      title: 'Movie Choice',
      subtitle: 'Pick Family Movie Night',
      cost: 250,
      icon: '🎬',
    },
    {
      id: 'r3',
      title: 'Staying Up Later',
      subtitle: '+30 mins past bedtime',
      cost: 350,
      icon: '🌙',
    },
    {
      id: 'r4',
      title: 'Dinner Choice',
      subtitle: 'Pick Family Dinner',
      cost: 500,
      icon: '🍕',
    },
    {
      id: 'r5',
      title: 'A Party',
      subtitle: 'Mini Friend Party / Theme Sleepover',
      cost: 2500,
      icon: '🎉',
    },
  ],
  activityLog: [
    {
      id: 'log_init',
      type: 'bonus',
      title: 'Welcome to Gabriella’s Ohana Tracker!',
      detail: 'Starting balance set to 220 pts ($2.20)',
      delta: 220,
      timestamp: new Date().toISOString(),
    },
  ],
});

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(createInitialState);
  const [isLoaded, setIsLoaded] = useState(false);

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('today'); // today | weekly | rewards
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [now, setNow] = useState(new Date());
  const [toast, setToast] = useState(null);
  const [celebratingId, setCelebratingId] = useState(null);

  // Modals & Popovers
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [choreModal, setChoreModal] = useState(null); // null | { mode: 'add' | 'edit', chore?: obj }
  const [rewardModal, setRewardModal] = useState(null); // null | { mode: 'add' | 'edit', reward?: obj }
  const [cutoffPreviewOpen, setCutoffPreviewOpen] = useState(false);
  const [manualAdjustOpen, setManualAdjustOpen] = useState(false);

  // Inline Partial Grading Popover
  const [partialPopoverId, setPartialPopoverId] = useState(null);
  const [partialPercent, setPartialPercent] = useState(50);
  const [partialNote, setPartialNote] = useState('');

  // Weekly Plan View Controls
  const [weeklyFilter, setWeeklyFilter] = useState('all'); // all | daily | weekly
  const [selectedDayTab, setSelectedDayTab] = useState(getDayShort());
  const [logExpanded, setLogExpanded] = useState(false);

  const todayKey = getTodayKey(now);
  const todayShort = getDayShort(now);

  // Toast helper
  const showToast = (message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Live Clock Tick
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(interval);
  }, []);

  // 1. Firebase Auth Setup (Mandatory Rule 3)
  useEffect(() => {
    if (!auth) {
      setIsLoaded(true);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // 2. Firestore Realtime Sync (Mandatory Rules 1, 2, 3)
  useEffect(() => {
    if (!user || !db) return;
    const stateDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'gabriella_tracker',
      'state'
    );
    const unsubscribe = onSnapshot(
      stateDocRef,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          setData((prev) => ({ ...prev, ...remote }));
        } else {
          const initial = createInitialState();
          setDoc(stateDocRef, initial).catch((e) => console.error('Init write error:', e));
        }
        setIsLoaded(true);
      },
      (error) => {
        console.error('Firestore listener error:', error);
        setIsLoaded(true);
      }
    );
    return () => unsubscribe();
  }, [user]);

  // Persist helper (optimistic local state + Firestore write)
  const updateData = (updater) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (user && db) {
        const stateDocRef = doc(
          db,
          'artifacts',
          appId,
          'public',
          'data',
          'gabriella_tracker',
          'state'
        );
        setDoc(stateDocRef, next).catch((err) => console.error('Save error:', err));
      }
      return next;
    });
  };

  // ============================================================================
  // DERIVED DATA FOR TODAY & WEEKLY BUDGET
  // ============================================================================
  const todayMap = data.dailyProgress?.[todayKey] || {};

  const todaysChores = useMemo(() => {
    return data.chores.filter((c) => isChoreScheduledForDay(c, todayShort, todayKey));
  }, [data.chores, todayShort, todayKey]);

  const todayStats = useMemo(() => {
    let available = 0;
    let earned = 0;
    let completedCount = 0;
    todaysChores.forEach((c) => {
      available += c.points;
      const entry = todayMap[c.id];
      if (entry) {
        if (entry.status === 'completed') {
          earned += entry.delta || c.points;
          completedCount += 1;
        } else if (entry.status === 'partial') {
          earned += entry.delta || 0;
          completedCount += 0.5;
        }
      }
    });
    const pct = available > 0 ? Math.min(100, Math.round((earned / available) * 100)) : 0;
    return { available, earned, completedCount, total: todaysChores.length, pct };
  }, [todaysChores, todayMap]);

  const stitchMood =
    todayStats.pct >= 85 ? 'ecstatic' : todayStats.pct >= 35 ? 'happy' : 'chill';

  // Incomplete chores eligible for 8:00 PM Cutoff Penalty
  const cutoffEligibleChores = useMemo(() => {
    return todaysChores.filter((c) => {
      const entry = todayMap[c.id];
      const status = entry?.status || 'active';
      return (status === 'active' || status === 'pending_approval') && (c.penaltyPoints || 0) > 0;
    });
  }, [todaysChores, todayMap]);

  // Automatic 8:00 PM Cutoff Trigger
  useEffect(() => {
    if (!isLoaded) return;
    const [ch, cm] = (data.settings?.cutoffTime || '20:00').split(':').map(Number);
    const cutoffDate = new Date(now);
    cutoffDate.setHours(ch, cm, 0, 0);

    if (now >= cutoffDate && data.lastCutoffRunDate !== todayKey && cutoffEligibleChores.length > 0) {
      applyCutoffPenalties();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, isLoaded, todayKey]);

  // Weekly Budget Math
  const weeklyBudget = useMemo(() => {
    let dailyPerDay = 0;
    let weeklySpecificPerWeek = 0;
    data.chores.forEach((c) => {
      if (c.recurrence === 'daily') {
        dailyPerDay += Number(c.points) || 0;
      } else if (c.recurrence === 'weekly') {
        const dayCount = (c.days || []).length;
        weeklySpecificPerWeek += (Number(c.points) || 0) * dayCount;
      }
    });
    const dailyPerWeek = dailyPerDay * 7;
    const totalWeeklyMax = dailyPerWeek + weeklySpecificPerWeek;
    return { dailyPerDay, dailyPerWeek, weeklySpecificPerWeek, totalWeeklyMax };
  }, [data.chores]);

  const countdown = formatCountdownToCutoff(now, data.settings?.cutoffTime);

  // ============================================================================
  // CORE ACTIONS: GRADING, CUTOFF, REWARDS, CHORES
  // ============================================================================
  const applyChoreGrade = (chore, newStatus, options = {}) => {
    const { percent = 100, note = '' } = options;

    if (newStatus === 'completed') {
      setCelebratingId(chore.id);
      setTimeout(() => setCelebratingId(null), 950);
    }

    updateData((prev) => {
      const prevDayMap = prev.dailyProgress?.[todayKey] || {};
      const prevEntry = prevDayMap[chore.id];
      const prevDelta = prevEntry?.delta || 0;

      let newDelta = 0;
      let logTitle = '';
      let logDetail = '';
      let logType = newStatus;

      if (newStatus === 'completed') {
        newDelta = chore.points;
        logTitle = `Completed: ${chore.title}`;
        logDetail = 'Full credit (100%)';
      } else if (newStatus === 'partial') {
        newDelta = Math.round((chore.points * percent) / 100);
        logTitle = `Partial (${percent}%): ${chore.title}`;
        logDetail = note.trim() || 'Partial credit awarded';
      } else if (newStatus === 'penalty') {
        newDelta = -(chore.penaltyPoints || 0);
        logTitle = `Missed / Late: ${chore.title}`;
        logDetail = note.trim() || 'Penalty applied';
      } else if (newStatus === 'excused') {
        newDelta = 0;
        logTitle = `Excused: ${chore.title}`;
        logDetail = '0 pts · No penalty';
      } else if (newStatus === 'active') {
        newDelta = 0;
      }

      // Reverse any previous delta for this chore today, then apply newDelta
      let nextPoints = prev.points - prevDelta + newDelta;
      if (prev.settings?.zeroPointFloor) {
        nextPoints = Math.max(0, nextPoints);
      }

      const nextDayMap = { ...prevDayMap };
      if (newStatus === 'active') {
        delete nextDayMap[chore.id];
      } else {
        nextDayMap[chore.id] = {
          status: newStatus,
          delta: newDelta,
          partialPercent: newStatus === 'partial' ? percent : newStatus === 'completed' ? 100 : 0,
          note: note.trim(),
        };
      }

      const nextLog =
        newStatus === 'active' || newStatus === 'pending_approval'
          ? prev.activityLog || []
          : [
              {
                id: 'log_' + Date.now() + Math.random().toString(36).slice(2, 5),
                type: logType,
                title: logTitle,
                detail: logDetail,
                delta: newDelta,
                timestamp: new Date().toISOString(),
              },
              ...(prev.activityLog || []).slice(0, 49),
            ];

      return {
        ...prev,
        points: nextPoints,
        dailyProgress: {
          ...(prev.dailyProgress || {}),
          [todayKey]: nextDayMap,
        },
        activityLog: nextLog,
      };
    });

    if (newStatus === 'completed') {
      showToast(`Awesome! +${chore.points} pts (${formatDollars(chore.points)})`, 'success');
    } else if (newStatus === 'partial') {
      const awarded = Math.round((chore.points * percent) / 100);
      showToast(`Partial (${percent}%): +${awarded} pts awarded`, 'info');
    } else if (newStatus === 'penalty') {
      showToast(`Penalty applied: -${chore.penaltyPoints} pts`, 'coral');
    } else if (newStatus === 'excused') {
      showToast(`"${chore.title}" excused`, 'info');
    }
  };

  const handleKidTapChore = (chore) => {
    const entry = todayMap[chore.id];
    const status = entry?.status || 'active';

    if (parentUnlocked) {
      // In Parent Mode, tapping the card toggles full complete / reset
      if (status === 'completed') {
        applyChoreGrade(chore, 'active');
      } else {
        applyChoreGrade(chore, 'completed');
      }
      return;
    }

    // Kid Mode: only toggle between 'active' and 'pending_approval'
    if (status === 'completed' || status === 'partial' || status === 'penalty' || status === 'excused') {
      showToast('Already graded by a parent today!', 'info');
      return;
    }

    const nextStatus = status === 'pending_approval' ? 'active' : 'pending_approval';
    updateData((prev) => {
      const prevDayMap = prev.dailyProgress?.[todayKey] || {};
      const nextDayMap = { ...prevDayMap };
      if (nextStatus === 'active') {
        delete nextDayMap[chore.id];
      } else {
        nextDayMap[chore.id] = { status: 'pending_approval', delta: 0, partialPercent: 0, note: '' };
      }
      return {
        ...prev,
        dailyProgress: {
          ...(prev.dailyProgress || {}),
          [todayKey]: nextDayMap,
        },
      };
    });

    if (nextStatus === 'pending_approval') {
      showToast(`"${chore.title}" is Ready for Parent Check!`, 'info');
    }
  };

  const applyCutoffPenalties = () => {
    if (cutoffEligibleChores.length === 0) {
      setCutoffPreviewOpen(false);
      showToast('All chores are already handled for today!', 'success');
      return;
    }

    let totalDeducted = 0;
    const count = cutoffEligibleChores.length;

    updateData((prev) => {
      const prevDayMap = { ...(prev.dailyProgress?.[todayKey] || {}) };
      const newLogs = [];

      cutoffEligibleChores.forEach((c) => {
        const pen = c.penaltyPoints || 0;
        totalDeducted += pen;
        prevDayMap[c.id] = {
          status: 'penalty',
          delta: -pen,
          partialPercent: 0,
          note: 'Missed 8:00 PM cutoff',
        };
        newLogs.push({
          id: 'log_' + Date.now() + Math.random().toString(36).slice(2, 5),
          type: 'penalty',
          title: `8:00 PM Cutoff: ${c.title}`,
          detail: 'Incomplete at cutoff',
          delta: -pen,
          timestamp: new Date().toISOString(),
        });
      });

      let nextPoints = prev.points - totalDeducted;
      if (prev.settings?.zeroPointFloor) nextPoints = Math.max(0, nextPoints);

      return {
        ...prev,
        points: nextPoints,
        lastCutoffRunDate: todayKey,
        dailyProgress: {
          ...(prev.dailyProgress || {}),
          [todayKey]: prevDayMap,
        },
        activityLog: [...newLogs, ...(prev.activityLog || [])].slice(0, 50),
      };
    });

    setCutoffPreviewOpen(false);
    showToast(
      `8:00 PM Cutoff applied to ${count} chore${count > 1 ? 's' : ''} (-${totalDeducted} pts).`,
      'coral'
    );
  };

  const handleRedeemReward = (reward) => {
    if (!parentUnlocked) {
      setPinModalOpen(true);
      return;
    }
    if (data.points < reward.cost) {
      showToast(`Needs ${reward.cost - data.points} more pts to redeem.`, 'coral');
      return;
    }

    updateData((prev) => ({
      ...prev,
      points: prev.points - reward.cost,
      activityLog: [
        {
          id: 'log_' + Date.now(),
          type: 'redeem',
          title: `Redeemed: ${reward.title}`,
          detail: reward.subtitle || 'Ohana Reward',
          delta: -reward.cost,
          timestamp: new Date().toISOString(),
        },
        ...(prev.activityLog || []).slice(0, 49),
      ],
    }));
    showToast(`Redeemed "${reward.title}"! Way to go, Gabriella!`, 'success');
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput === (data.settings?.pin || '1234')) {
      setParentUnlocked(true);
      setPinModalOpen(false);
      setPinInput('');
      setPinError('');
      showToast('Parent Mode unlocked', 'success');
    } else {
      setPinError('Incorrect PIN (default is 1234)');
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="min-h-screen w-full text-[#F7F1E3] relative overflow-x-hidden selection:bg-[#38BDF8]/40 font-sans">
      {/* Liquid Glass & Lagoon Twilight Styles */}
      <style>{`
        .lagoon-bg {
          background:
            radial-gradient(circle at 16% 14%, rgba(33, 230, 193, 0.14) 0%, transparent 42%),
            radial-gradient(circle at 86% 18%, rgba(46, 134, 222, 0.24) 0%, transparent 46%),
            radial-gradient(circle at 76% 86%, rgba(255, 107, 129, 0.11) 0%, transparent 44%),
            linear-gradient(145deg, #071E3D 0%, #12336B 54%, #0B2246 100%);
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.075);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-top-color: rgba(255, 255, 255, 0.24);
          border-left-color: rgba(255, 255, 255, 0.20);
          box-shadow: 0 14px 38px rgba(3, 12, 28, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.12);
          border-radius: 24px;
        }
        .glass-pill {
          background: rgba(255, 255, 255, 0.085);
          backdrop-filter: blur(18px) saturate(150%);
          -webkit-backdrop-filter: blur(18px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-top-color: rgba(255, 255, 255, 0.28);
        }
        .glass-input {
          background: rgba(7, 30, 61, 0.52);
          border: 1px solid rgba(255, 255, 255, 0.18);
          color: #F7F1E3;
        }
        .glass-input:focus {
          outline: none;
          border-color: #38BDF8;
          box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.22);
        }
        @keyframes driftOrb {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(24px, -18px) scale(1.07); }
        }
        .animate-orb { animation: driftOrb 17s ease-in-out infinite; }
        .animate-orb-slow { animation: driftOrb 23s ease-in-out infinite reverse; }
        @keyframes approveRipple {
          0% { transform: scale(0.97); box-shadow: 0 0 0 0 rgba(33, 230, 193, 0.55); }
          55% { transform: scale(1.015); box-shadow: 0 0 26px 6px rgba(33, 230, 193, 0.32); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(33, 230, 193, 0); }
        }
        .approve-pop { animation: approveRipple 0.85s ease-out; }
      `}</style>

      {/* Fixed Ambient Background */}
      <div className="fixed inset-0 lagoon-bg -z-20" />
      <div className="fixed top-[-12%] left-[-8%] w-[440px] h-[440px] rounded-full bg-[#21E6C1]/15 blur-[120px] -z-10 animate-orb pointer-events-none" />
      <div className="fixed bottom-[-14%] right-[-6%] w-[480px] h-[480px] rounded-full bg-[#38BDF8]/15 blur-[130px] -z-10 animate-orb-slow pointer-events-none" />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50">
          <div
            className={`glass-pill px-4 py-3 rounded-2xl flex items-center gap-2.5 text-sm font-medium shadow-2xl ${
              toast.tone === 'coral'
                ? 'border-[#FF6B81]/50 text-[#FFD6DC]'
                : toast.tone === 'success'
                ? 'border-[#21E6C1]/50 text-[#D4FFF5]'
                : 'border-[#38BDF8]/45 text-[#F7F1E3]'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-[#21E6C1]" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* ====================================================================
          TOP FLOATING GLASS HEADER
      ==================================================================== */}
      <header className="sticky top-0 z-30 px-4 pt-3 pb-2 max-w-6xl mx-auto">
        <div className="glass-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Live Time */}
          <div className="flex items-center gap-3">
            <StitchMascot mood={stitchMood} className="w-10 h-8 shrink-0" />
            <div>
              <h1 className="text-base sm:text-lg font-semibold tracking-tight leading-tight text-[#F7F1E3]">
                Gabriella&apos;s Ohana Tracker
              </h1>
              <div className="text-[11px] text-[#F7F1E3]/65 flex items-center gap-2 mt-0.5">
                <span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                <span>•</span>
                <span className={countdown.passed ? 'text-[#FF6B81]' : 'text-[#21E6C1]'}>
                  {countdown.label}
                </span>
              </div>
            </div>
          </div>

          {/* Desktop / Tablet 3-Tab Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10">
            {[
              { id: 'today', label: 'Today', icon: Sun },
              { id: 'weekly', label: 'Weekly Plan', icon: CalendarDays },
              { id: 'rewards', label: 'Rewards', icon: Award },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-[#2E86DE] text-white shadow-lg shadow-[#2E86DE]/30'
                      : 'text-[#F7F1E3]/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Points + Dollar Balance & Parent Lock */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('rewards')}
              className="px-3.5 py-1.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 flex items-center gap-2 transition"
              title="View Ohana Rewards"
            >
              <HibiscusIcon className="w-4 h-4 text-[#FF6B81]" />
              <span className="text-sm font-semibold text-white">
                {data.points} pts
              </span>
              <span className="text-xs text-[#21E6C1] font-medium border-l border-white/15 pl-2">
                {formatDollars(data.points)}
              </span>
            </button>

            <button
              onClick={() => {
                if (parentUnlocked) {
                  setParentUnlocked(false);
                  showToast('Parent Mode locked', 'info');
                } else {
                  setPinModalOpen(true);
                }
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition border ${
                parentUnlocked
                  ? 'bg-[#21E6C1]/20 border-[#21E6C1]/45 text-[#D4FFF5]'
                  : 'bg-white/6 border-white/15 text-[#F7F1E3]/80 hover:bg-white/12'
              }`}
            >
              {parentUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{parentUnlocked ? 'Parent On' : 'Parent'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT
      ==================================================================== */}
      <main className="max-w-6xl mx-auto px-4 pt-3 pb-28 md:pb-12">
        {/* ==================== 1. TODAY VIEW ==================== */}
        {activeTab === 'today' && (
          <div className="space-y-6">
            {/* Top Row: Stitch's Goodness Meter + Parent Cutoff Action */}
            <section className="glass-card p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="flex items-center gap-4 flex-1 w-full">
                <div className="p-2.5 rounded-2xl bg-white/6 border border-white/12 shrink-0">
                  <StitchMascot mood={stitchMood} className="w-16 h-14" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#21E6C1]">
                        Stitch&apos;s Goodness Meter
                      </span>
                      <h2 className="text-lg sm:text-xl font-semibold text-white">
                        {todayStats.earned} / {todayStats.available} pts earned today
                      </h2>
                    </div>
                    <span className="text-2xl font-bold text-[#38BDF8]">{todayStats.pct}%</span>
                  </div>

                  {/* Liquid Progress Bar */}
                  <div className="h-3.5 w-full rounded-full bg-[#071E3D]/70 p-0.5 border border-white/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2E86DE] via-[#38BDF8] to-[#21E6C1] transition-all duration-700"
                      style={{ width: `${Math.max(6, todayStats.pct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#F7F1E3]/65 mt-1.5">
                    <span>
                      {now.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' })}
                    </span>
                    <span>
                      Today&apos;s Value: {formatDollars(todayStats.earned)} of {formatDollars(todayStats.available)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Parent Mode Quick Action: Run 8:00 PM Cutoff Check */}
              {parentUnlocked && (
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                  <button
                    onClick={() => setCutoffPreviewOpen(true)}
                    className="px-4 py-2.5 rounded-2xl bg-[#FF6B81]/20 hover:bg-[#FF6B81]/30 border border-[#FF6B81]/45 text-xs font-semibold text-[#FFD6DC] flex items-center gap-2 transition"
                  >
                    <Clock className="w-4 h-4" />
                    Run 8:00 PM Cutoff Check
                    {cutoffEligibleChores.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#FF6B81]/40 text-[10px]">
                        {cutoffEligibleChores.length}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </section>

            {/* Today's Chores Grouped by Time of Day */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {TIME_BLOCKS.map((block) => {
                const blockChores = todaysChores.filter((c) => c.timeBlock === block);
                if (blockChores.length === 0) return null;

                const blockLabel = block === 'Anytime' ? `Weekly Tasks · ${todayShort}` : block;

                return (
                  <section key={block} className="glass-card p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-3.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#38BDF8]">
                        {block === 'Morning' && <Sun className="w-4 h-4" />}
                        {block === 'After School' && <Sunset className="w-4 h-4" />}
                        {block === 'Evening' && <Moon className="w-4 h-4" />}
                        {block === 'Anytime' && <Sparkles className="w-4 h-4 text-[#21E6C1]" />}
                        <span>{blockLabel}</span>
                      </div>
                      <span className="text-xs text-[#F7F1E3]/55">
                        {blockChores.reduce((sum, c) => sum + c.points, 0)} pts
                      </span>
                    </div>

                    <div className="space-y-3">
                      {blockChores.map((chore) => {
                        const entry = todayMap[chore.id];
                        const status = entry?.status || 'active';
                        const isGraded = ['completed', 'partial', 'penalty', 'excused'].includes(status);

                        return (
                          <div
                            key={chore.id}
                            className={`p-4 rounded-2xl border relative overflow-hidden transition-all ${
                              celebratingId === chore.id ? 'approve-pop' : ''
                            } ${
                              status === 'completed'
                                ? 'bg-[#21E6C1]/12 border-[#21E6C1]/35'
                                : status === 'pending_approval'
                                ? 'bg-[#38BDF8]/18 border-[#38BDF8]/55 shadow-lg shadow-[#38BDF8]/15'
                                : status === 'penalty'
                                ? 'bg-[#FF6B81]/15 border-[#FF6B81]/45'
                                : status === 'excused'
                                ? 'bg-white/4 border-white/10 opacity-70'
                                : 'bg-white/6 border-white/12 hover:bg-white/10'
                            }`}
                          >
                            {/* Partial Credit Liquid Fill */}
                            {status === 'partial' && (
                              <div
                                className="absolute inset-y-0 left-0 bg-[#38BDF8]/20 pointer-events-none"
                                style={{ width: `${entry.partialPercent}%` }}
                              />
                            )}

                            {/* Main Tap Target */}
                            <div
                              onClick={() => handleKidTapChore(chore)}
                              className="relative flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-2xl shrink-0">{chore.icon || '✨'}</span>
                                <div className="min-w-0">
                                  <div
                                    className={`text-sm sm:text-base font-medium truncate ${
                                      status === 'completed' ? 'line-through text-white/65' : 'text-white'
                                    }`}
                                  >
                                    {chore.title}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px]">
                                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#F7F1E3]/75">
                                      {chore.recurrence === 'daily'
                                        ? 'Daily'
                                        : chore.recurrence === 'weekly'
                                        ? `Weekly · ${todayShort}`
                                        : 'One-Time'}
                                    </span>
                                    {status === 'pending_approval' && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#38BDF8]/25 text-[#BAE6FD] font-medium animate-pulse">
                                        Ready for Parent Check
                                      </span>
                                    )}
                                    {status === 'completed' && (
                                      <span className="text-[#21E6C1] font-medium">
                                        ✓ +{entry.delta} pts
                                      </span>
                                    )}
                                    {status === 'partial' && (
                                      <span className="text-[#BAE6FD] font-medium">
                                        {entry.partialPercent}% (+{entry.delta} pts)
                                      </span>
                                    )}
                                    {status === 'penalty' && (
                                      <span className="text-[#FFD6DC] font-medium">
                                        Missed ({entry.delta} pts)
                                      </span>
                                    )}
                                    {status === 'excused' && (
                                      <span className="text-white/60">Excused</span>
                                    )}
                                  </div>
                                  {entry?.note && (
                                    <div className="text-[11px] text-[#BAE6FD] mt-1 italic">
                                      &ldquo;{entry.note}&rdquo;
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Right Status Icon + Point Badge */}
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/10 text-[#F7F1E3]">
                                  +{chore.points} pts
                                </span>
                                {status === 'completed' ? (
                                  <CheckCircle2 className="w-6 h-6 text-[#21E6C1]" />
                                ) : status === 'pending_approval' ? (
                                  <Clock className="w-6 h-6 text-[#38BDF8]" />
                                ) : status === 'penalty' ? (
                                  <AlertTriangle className="w-6 h-6 text-[#FF6B81]" />
                                ) : (
                                  <Circle className="w-6 h-6 text-white/35" />
                                )}
                              </div>
                            </div>

                            {/* Parent Mode 1-Tap Grading Bar */}
                            {parentUnlocked && (
                              <div className="relative mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                                {!isGraded ? (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      onClick={() => applyChoreGrade(chore, 'completed')}
                                      className="px-2.5 py-1 rounded-lg bg-[#21E6C1]/20 hover:bg-[#21E6C1]/35 text-[#D4FFF5] text-xs font-medium transition"
                                    >
                                      Full (100%)
                                    </button>
                                    <button
                                      onClick={() => {
                                        setPartialPopoverId(
                                          partialPopoverId === chore.id ? null : chore.id
                                        );
                                        setPartialPercent(50);
                                        setPartialNote('');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-[#38BDF8]/20 hover:bg-[#38BDF8]/35 text-[#BAE6FD] text-xs font-medium transition"
                                    >
                                      Partial
                                    </button>
                                    <button
                                      onClick={() => applyChoreGrade(chore, 'penalty')}
                                      className="px-2.5 py-1 rounded-lg bg-[#FF6B81]/20 hover:bg-[#FF6B81]/35 text-[#FFD6DC] text-xs font-medium transition"
                                    >
                                      Penalty (-{chore.penaltyPoints})
                                    </button>
                                    <button
                                      onClick={() => applyChoreGrade(chore, 'excused')}
                                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 text-xs font-medium transition"
                                    >
                                      Excuse
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => applyChoreGrade(chore, 'active')}
                                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white/80 flex items-center gap-1.5 transition"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Undo / Reset Today
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Inline Partial Credit Popover */}
                            {parentUnlocked && partialPopoverId === chore.id && (
                              <div className="relative mt-2.5 p-3 rounded-xl bg-[#071E3D]/85 border border-[#38BDF8]/40 space-y-2.5">
                                <div className="flex items-center gap-2">
                                  {[25, 50, 75].map((pct) => {
                                    const pts = Math.round((chore.points * pct) / 100);
                                    return (
                                      <button
                                        key={pct}
                                        onClick={() => setPartialPercent(pct)}
                                        className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
                                          partialPercent === pct
                                            ? 'bg-[#2E86DE] text-white'
                                            : 'bg-white/10 text-white/75 hover:bg-white/15'
                                        }`}
                                      >
                                        {pct}% (+{pts})
                                      </button>
                                    );
                                  })}
                                </div>
                                <input
                                  type="text"
                                  value={partialNote}
                                  onChange={(e) => setPartialNote(e.target.value)}
                                  placeholder="Optional note (e.g. Toys away, desk still messy)"
                                  className="glass-input w-full rounded-lg px-3 py-1.5 text-xs"
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => setPartialPopoverId(null)}
                                    className="px-2.5 py-1 text-xs text-white/60 hover:text-white"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => {
                                      applyChoreGrade(chore, 'partial', {
                                        percent: partialPercent,
                                        note: partialNote,
                                      });
                                      setPartialPopoverId(null);
                                      setPartialNote('');
                                    }}
                                    className="px-3 py-1 rounded-lg bg-[#2E86DE] text-white text-xs font-medium"
                                  >
                                    Award {partialPercent}%
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 2. WEEKLY PLAN & CHORE BUILDER ==================== */}
        {activeTab === 'weekly' && (
          <div className="space-y-6">
            {/* Live Weekly Budget Summary Glass Bar */}
            <section className="glass-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#21E6C1]">
                    Weekly Point Economy (100 pts = $1.00)
                  </span>
                  <h2 className="text-2xl font-semibold text-white mt-0.5">
                    {weeklyBudget.totalWeeklyMax} pts · {formatDollars(weeklyBudget.totalWeeklyMax)} max/wk
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="px-3.5 py-2 rounded-2xl bg-white/6 border border-white/10">
                    <div className="text-white/55">Daily Repeating</div>
                    <div className="font-semibold text-white mt-0.5">
                      {weeklyBudget.dailyPerDay} pts/day ({weeklyBudget.dailyPerWeek} pts/wk)
                    </div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-white/6 border border-white/10">
                    <div className="text-white/55">Weekly Specific</div>
                    <div className="font-semibold text-white mt-0.5">
                      {weeklyBudget.weeklySpecificPerWeek} pts/wk
                    </div>
                  </div>
                  {parentUnlocked ? (
                    <button
                      onClick={() => setChoreModal({ mode: 'add' })}
                      className="px-4 py-2.5 rounded-2xl bg-[#2E86DE] hover:bg-[#2573C2] text-white font-semibold flex items-center gap-1.5 shadow-lg shadow-[#2E86DE]/30 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Add Chore
                    </button>
                  ) : (
                    <button
                      onClick={() => setPinModalOpen(true)}
                      className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 font-medium flex items-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Unlock to Edit
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 p-1 rounded-full bg-white/5 border border-white/10 text-xs">
                {[
                  { id: 'all', label: 'All Chores' },
                  { id: 'daily', label: 'Daily Repeating' },
                  { id: 'weekly', label: 'Weekly Schedule' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setWeeklyFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full font-medium transition ${
                      weeklyFilter === f.id
                        ? 'bg-[#2E86DE] text-white'
                        : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Mon-Sun Day Selector Strip (when in Weekly Schedule mode) */}
              {weeklyFilter === 'weekly' && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {DAYS_OF_WEEK.map((d) => {
                    const dayPts = data.chores
                      .filter((c) => isChoreScheduledForDay(c, d, todayKey))
                      .reduce((s, c) => s + c.points, 0);
                    return (
                      <button
                        key={d}
                        onClick={() => setSelectedDayTab(d)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition shrink-0 ${
                          selectedDayTab === d
                            ? 'bg-[#21E6C1]/20 border-[#21E6C1]/50 text-[#D4FFF5]'
                            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        <span>{d}</span>
                        <span className="ml-1.5 opacity-70">{dayPts}p</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chores Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.chores
                .filter((c) => {
                  if (weeklyFilter === 'daily') return c.recurrence === 'daily';
                  if (weeklyFilter === 'weekly') return isChoreScheduledForDay(c, selectedDayTab, todayKey);
                  return true;
                })
                .map((chore) => (
                  <div
                    key={chore.id}
                    className="glass-card p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl shrink-0">{chore.icon || '✨'}</span>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-semibold text-white truncate">
                          {chore.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-white/65">
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#38BDF8]">
                            {chore.recurrence === 'daily'
                              ? 'Every Day'
                              : chore.recurrence === 'weekly'
                              ? (chore.days || []).join(', ')
                              : 'One-Time'}
                          </span>
                          <span>• {chore.timeBlock}</span>
                          <span>• Penalty -{chore.penaltyPoints} pts</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-bold text-[#21E6C1]">+{chore.points} pts</div>
                        <div className="text-[10px] text-white/55">{formatDollars(chore.points)}</div>
                      </div>
                      {parentUnlocked && (
                        <div className="flex items-center gap-1 pl-2 border-l border-white/10">
                          <button
                            onClick={() => setChoreModal({ mode: 'edit', chore })}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
                            title="Edit Chore"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              updateData((prev) => ({
                                ...prev,
                                chores: prev.chores.filter((x) => x.id !== chore.id),
                              }));
                              showToast(`Deleted "${chore.title}"`, 'info');
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-[#FF6B81]"
                            title="Delete Chore"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ==================== 3. REWARDS & HISTORY ==================== */}
        {activeTab === 'rewards' && (
          <div className="space-y-6">
            {/* Balance Banner */}
            <section className="glass-card p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FF6B81]/15 border border-[#FF6B81]/35 flex items-center justify-center">
                  <HibiscusIcon className="w-8 h-8 text-[#FF6B81]" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#21E6C1]">
                    Gabriella&apos;s Ohana Bank
                  </div>
                  <div className="text-3xl font-bold text-white flex items-baseline gap-2.5 mt-0.5">
                    <span>{data.points} pts</span>
                    <span className="text-lg font-medium text-[#21E6C1]">
                      ({formatDollars(data.points)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {parentUnlocked ? (
                  <>
                    <button
                      onClick={() => setManualAdjustOpen(true)}
                      className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium flex items-center gap-1.5"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Adjust Points
                    </button>
                    <button
                      onClick={() => setRewardModal({ mode: 'add' })}
                      className="px-4 py-2 rounded-xl bg-[#2E86DE] hover:bg-[#2573C2] text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-[#2E86DE]/25"
                    >
                      <Plus className="w-4 h-4" />
                      Add Reward
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setPinModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium flex items-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Unlock Parent Mode to Redeem
                  </button>
                )}
              </div>
            </section>

            {/* Proportional Rewards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.rewards.map((reward) => {
                const pct = Math.min(100, Math.round((data.points / reward.cost) * 100));
                const remaining = Math.max(0, reward.cost - data.points);
                const unlocked = data.points >= reward.cost;

                return (
                  <div
                    key={reward.id}
                    className="glass-card p-5 relative overflow-hidden flex flex-col justify-between min-h-[175px]"
                  >
                    {/* Liquid Progress Fill */}
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#2E86DE]/25 via-[#38BDF8]/10 to-transparent transition-all duration-700 pointer-events-none"
                      style={{ height: `${pct}%` }}
                    />

                    <div className="relative flex items-start justify-between gap-2">
                      <span className="text-3xl">{reward.icon || '🎁'}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/12 text-[#F7F1E3]">
                          {reward.cost} pts · {formatDollars(reward.cost)}
                        </span>
                        {parentUnlocked && (
                          <button
                            onClick={() => setRewardModal({ mode: 'edit', reward })}
                            className="p-1.5 rounded-lg bg-white/8 hover:bg-white/18 text-white/70"
                            title="Edit Reward"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="relative mt-4">
                      <h3 className="text-base font-semibold text-white">{reward.title}</h3>
                      {reward.subtitle && (
                        <p className="text-xs text-white/65 mt-0.5">{reward.subtitle}</p>
                      )}

                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#21E6C1]">
                          {unlocked ? 'Ready to redeem!' : `${remaining} pts to go`}
                        </span>
                        <button
                          onClick={() => handleRedeemReward(reward)}
                          disabled={!unlocked}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                            unlocked
                              ? 'bg-[#21E6C1] hover:bg-[#19CFAF] text-[#071E3D] shadow-lg shadow-[#21E6C1]/25'
                              : 'bg-white/10 text-white/40 cursor-not-allowed'
                          }`}
                        >
                          Redeem
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Collapsible Recent Activity Log */}
            <section className="glass-card overflow-hidden">
              <button
                onClick={() => setLogExpanded(!logExpanded)}
                className="w-full px-5 py-4 flex items-center justify-between text-sm font-semibold hover:bg-white/5 transition"
              >
                <span className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#38BDF8]" />
                  Recent Activity Log ({(data.activityLog || []).length})
                </span>
                {logExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {logExpanded && (
                <div className="px-5 pb-4 pt-1 border-t border-white/10 space-y-2 max-h-[340px] overflow-y-auto">
                  {(data.activityLog || []).length === 0 ? (
                    <p className="text-xs text-white/50 py-4 text-center">No activity logged yet.</p>
                  ) : (
                    data.activityLog.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-white/5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-white truncate">{item.title}</div>
                          <div className="text-[11px] text-white/55">
                            {item.detail} •{' '}
                            {new Date(item.timestamp).toLocaleTimeString([], {
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                        <span
                          className={`font-semibold shrink-0 ${
                            item.delta > 0
                              ? 'text-[#21E6C1]'
                              : item.delta < 0
                              ? 'text-[#FF6B81]'
                              : 'text-white/60'
                          }`}
                        >
                          {item.delta > 0 ? `+${item.delta}` : item.delta} pts
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* ====================================================================
          MOBILE FLOATING BOTTOM NAV PILL
      ==================================================================== */}
      <nav className="md:hidden fixed bottom-4 left-4 right-4 z-30">
        <div className="glass-pill rounded-full p-1.5 flex items-center justify-around shadow-2xl">
          {[
            { id: 'today', label: 'Today', icon: Sun },
            { id: 'weekly', label: 'Weekly Plan', icon: CalendarDays },
            { id: 'rewards', label: 'Rewards', icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2.5 rounded-full flex flex-col items-center gap-0.5 text-[11px] font-medium transition ${
                  active ? 'bg-[#2E86DE] text-white shadow-md' : 'text-white/75'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ====================================================================
          MODALS
      ==================================================================== */}

      {/* 1. Parent PIN Modal */}
      {pinModalOpen && (
        <ModalWrapper title="Unlock Parent Mode" onClose={() => setPinModalOpen(false)}>
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <p className="text-xs text-white/75">
              Enter your 4-digit Parent PIN to grade chores, edit schedules, or redeem rewards.
              <span className="block mt-1 text-[#21E6C1]">Default PIN: 1234</span>
            </p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError('');
              }}
              placeholder="••••"
              autoFocus
              className="glass-input w-full rounded-xl px-4 py-3 text-center text-2xl tracking-[0.5em]"
            />
            {pinError && <p className="text-xs text-[#FF6B81]">{pinError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#2E86DE] hover:bg-[#2573C2] text-white font-semibold text-sm"
            >
              Unlock
            </button>
          </form>
        </ModalWrapper>
      )}

      {/* 2. 8:00 PM Cutoff Confirmation Preview Modal */}
      {cutoffPreviewOpen && (
        <ModalWrapper title="8:00 PM Cutoff Check" onClose={() => setCutoffPreviewOpen(false)}>
          <div className="space-y-4 text-xs">
            {cutoffEligibleChores.length === 0 ? (
              <p className="text-white/75">
                All of today&apos;s chores with penalties are already completed, excused, or graded!
              </p>
            ) : (
              <>
                <p className="text-white/75">
                  The following incomplete chores will receive their 8:00 PM penalty:
                </p>
                <div className="space-y-2 max-h-[240px] overflow-y-auto">
                  {cutoffEligibleChores.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#FF6B81]/12 border border-[#FF6B81]/30"
                    >
                      <span className="font-medium text-white">
                        {c.icon} {c.title}
                      </span>
                      <span className="font-bold text-[#FFD6DC]">-{c.penaltyPoints} pts</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/10 font-semibold">
                  <span>Total Deduction (floored at 0 pts):</span>
                  <span className="text-[#FF6B81]">
                    -{cutoffEligibleChores.reduce((s, c) => s + (c.penaltyPoints || 0), 0)} pts
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setCutoffPreviewOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-white/80 font-medium"
              >
                Cancel
              </button>
              {cutoffEligibleChores.length > 0 && (
                <button
                  onClick={applyCutoffPenalties}
                  className="px-4 py-2 rounded-xl bg-[#FF6B81] hover:bg-[#E8586E] text-white font-semibold"
                >
                  Apply Penalties
                </button>
              )}
            </div>
          </div>
        </ModalWrapper>
      )}

      {/* 3. Add / Edit Chore Modal */}
      {choreModal && (
        <ChoreFormModal
          mode={choreModal.mode}
          initialChore={choreModal.chore}
          todayKey={todayKey}
          onSave={(choreObj) => {
            updateData((prev) => {
              if (choreModal.mode === 'edit') {
                return {
                  ...prev,
                  chores: prev.chores.map((c) => (c.id === choreObj.id ? choreObj : c)),
                };
              }
              return { ...prev, chores: [...prev.chores, choreObj] };
            });
            setChoreModal(null);
            showToast(choreModal.mode === 'edit' ? 'Chore updated!' : 'Chore added!', 'success');
          }}
          onClose={() => setChoreModal(null)}
        />
      )}

      {/* 4. Add / Edit Reward Modal */}
      {rewardModal && (
        <RewardFormModal
          mode={rewardModal.mode}
          initialReward={rewardModal.reward}
          onSave={(rewardObj) => {
            updateData((prev) => {
              if (rewardModal.mode === 'edit') {
                return {
                  ...prev,
                  rewards: prev.rewards.map((r) => (r.id === rewardObj.id ? rewardObj : r)),
                };
              }
              return { ...prev, rewards: [...prev.rewards, rewardObj] };
            });
            setRewardModal(null);
            showToast(rewardModal.mode === 'edit' ? 'Reward updated!' : 'Reward added!', 'success');
          }}
          onDelete={(id) => {
            updateData((prev) => ({
              ...prev,
              rewards: prev.rewards.filter((r) => r.id !== id),
            }));
            setRewardModal(null);
            showToast('Reward removed', 'info');
          }}
          onClose={() => setRewardModal(null)}
        />
      )}

      {/* 5. Manual Point Adjustment Modal */}
      {manualAdjustOpen && (
        <ManualAdjustModal
          onApply={(delta, reason) => {
            updateData((prev) => ({
              ...prev,
              points: Math.max(0, prev.points + delta),
              activityLog: [
                {
                  id: 'log_' + Date.now(),
                  type: delta >= 0 ? 'bonus' : 'penalty',
                  title: delta >= 0 ? 'Parent Bonus' : 'Point Adjustment',
                  detail: reason || 'Manual adjustment',
                  delta,
                  timestamp: new Date().toISOString(),
                },
                ...(prev.activityLog || []).slice(0, 49),
              ],
            }));
            setManualAdjustOpen(false);
            showToast(`Balance adjusted by ${delta > 0 ? '+' : ''}${delta} pts`, 'success');
          }}
          onClose={() => setManualAdjustOpen(false)}
        />
      )}
    </div>
  );
}

// ============================================================================
// SUB-COMPONENTS & MODALS
// ============================================================================
function ModalWrapper({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#041021]/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white/70">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ChoreFormModal({ mode, initialChore, todayKey, onSave, onClose }) {
  const [title, setTitle] = useState(initialChore?.title || '');
  const [icon, setIcon] = useState(initialChore?.icon || '✨');
  const [recurrence, setRecurrence] = useState(initialChore?.recurrence || 'daily');
  const [days, setDays] = useState(initialChore?.days || ['Wed']);
  const [timeBlock, setTimeBlock] = useState(initialChore?.timeBlock || 'Morning');
  const [points, setPoints] = useState(initialChore?.points ?? 20);
  const [penaltyPoints, setPenaltyPoints] = useState(initialChore?.penaltyPoints ?? 10);

  const handlePointsChange = (val) => {
    const num = Math.max(0, Number(val) || 0);
    setPoints(num);
    // Auto-suggest 50% penalty when creating a new chore
    if (mode === 'add') {
      setPenaltyPoints(Math.round(num / 2));
    }
  };

  const toggleDay = (d) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: initialChore?.id || 'c_' + Date.now(),
      title: title.trim(),
      icon,
      recurrence,
      days: recurrence === 'daily' ? DAYS_OF_WEEK : recurrence === 'weekly' ? days : [],
      oneTimeDate: recurrence === 'once' ? todayKey : null,
      timeBlock,
      points: Number(points) || 0,
      penaltyPoints: Number(penaltyPoints) || 0,
    });
  };

  return (
    <ModalWrapper title={mode === 'edit' ? 'Edit Chore' : 'Add New Chore'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label className="block text-white/65 mb-1">Chore Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Feed the Dog"
            required
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-white/65 mb-1.5">Icon</label>
          <div className="flex flex-wrap gap-1.5">
            {CHORE_ICONS.map((em) => (
              <button
                type="button"
                key={em}
                onClick={() => setIcon(em)}
                className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center border transition ${
                  icon === em
                    ? 'bg-[#2E86DE]/35 border-[#38BDF8]'
                    : 'bg-white/5 border-white/10 hover:bg-white/12'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        {/* Recurrence */}
        <div>
          <label className="block text-white/65 mb-1.5">Schedule</label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'daily', label: 'Every Day' },
              { id: 'weekly', label: 'Specific Days' },
              { id: 'once', label: 'One-Time' },
            ].map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setRecurrence(r.id)}
                className={`py-2 rounded-xl font-medium border transition ${
                  recurrence === r.id
                    ? 'bg-[#2E86DE] border-[#38BDF8] text-white'
                    : 'bg-white/5 border-white/10 text-white/70'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {recurrence === 'weekly' && (
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {DAYS_OF_WEEK.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium border transition ${
                    days.includes(d)
                      ? 'bg-[#21E6C1]/25 border-[#21E6C1]/60 text-[#D4FFF5]'
                      : 'bg-white/5 border-white/10 text-white/60'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Time of Day */}
        <div>
          <label className="block text-white/65 mb-1">Time of Day</label>
          <select
            value={timeBlock}
            onChange={(e) => setTimeBlock(e.target.value)}
            className="glass-input w-full rounded-xl px-3 py-2.5"
          >
            {TIME_BLOCKS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* Point Selector with Chips & Dollar Preview */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-white/65">Points Earned</label>
            <span className="text-[#21E6C1] font-semibold">
              {points} pts = {formatDollars(points)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {POINT_CHIPS.map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => handlePointsChange(p)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  points === p
                    ? 'bg-[#2E86DE] text-white'
                    : 'bg-white/8 text-white/75 hover:bg-white/15'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-white/55 mb-1">Custom Points</label>
              <input
                type="number"
                min="0"
                value={points}
                onChange={(e) => handlePointsChange(e.target.value)}
                className="glass-input w-full rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] text-white/55 mb-1">8:00 PM Penalty Pts</label>
              <input
                type="number"
                min="0"
                value={penaltyPoints}
                onChange={(e) => setPenaltyPoints(Math.max(0, Number(e.target.value) || 0))}
                className="glass-input w-full rounded-xl px-3 py-2"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#2E86DE] hover:bg-[#2573C2] text-white font-semibold text-sm"
        >
          {mode === 'edit' ? 'Save Changes' : 'Add Chore'}
        </button>
      </form>
    </ModalWrapper>
  );
}

function RewardFormModal({ mode, initialReward, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState(initialReward?.title || '');
  const [subtitle, setSubtitle] = useState(initialReward?.subtitle || '');
  const [cost, setCost] = useState(initialReward?.cost ?? 250);
  const [icon, setIcon] = useState(initialReward?.icon || '🎁');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      id: initialReward?.id || 'r_' + Date.now(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      cost: Math.max(10, Number(cost) || 100),
      icon: icon || '🎁',
    });
  };

  return (
    <ModalWrapper title={mode === 'edit' ? 'Edit Reward' : 'Add Ohana Reward'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Reward title (e.g. Ice Cream Trip)"
          required
          className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
        />
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Short description (optional)"
          className="glass-input w-full rounded-xl px-3 py-2"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-white/60 mb-1">
              Cost ({formatDollars(cost)})
            </label>
            <input
              type="number"
              min="10"
              step="10"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value) || 0)}
              className="glass-input w-full rounded-xl px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-white/60 mb-1">Emoji Icon</label>
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="glass-input w-full rounded-xl px-3 py-2"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          {mode === 'edit' && (
            <button
              type="button"
              onClick={() => onDelete(initialReward.id)}
              className="px-3.5 py-2.5 rounded-xl bg-[#FF6B81]/20 hover:bg-[#FF6B81]/35 text-[#FFD6DC] font-medium"
            >
              Delete
            </button>
          )}
          <button
            type="submit"
            className="flex-1 py-2.5 rounded-xl bg-[#2E86DE] hover:bg-[#2573C2] text-white font-semibold text-sm"
          >
            Save Reward
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

function ManualAdjustModal({ onApply, onClose }) {
  const [delta, setDelta] = useState(50);
  const [reason, setReason] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!delta) return;
    onApply(Number(delta), reason.trim());
  };

  return (
    <ModalWrapper title="Adjust Gabriella's Points" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        <p className="text-white/70">
          Add bonus points (positive number) or make a correction (negative number).
        </p>
        <input
          type="number"
          value={delta}
          onChange={(e) => setDelta(Number(e.target.value))}
          className="glass-input w-full rounded-xl px-3 py-2.5 text-base font-semibold"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (e.g. Helped carry groceries)"
          className="glass-input w-full rounded-xl px-3 py-2"
        />
        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#21E6C1] text-[#071E3D] font-semibold text-sm"
        >
          Apply {delta > 0 ? `+${delta}` : delta} pts
        </button>
      </form>
    </ModalWrapper>
  );
}