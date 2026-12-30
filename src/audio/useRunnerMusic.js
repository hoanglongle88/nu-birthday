import { useEffect, useRef, useState } from 'react';

const gameplayPhases = ['running', 'crossing', 'checkpoint', 'review'];

function play(audio) {
  if (audio?.paused && !document.hidden) void audio.play().catch(() => {});
}

function syncGameplay(audio, phase) {
  if (!audio) return;
  if (!document.hidden && gameplayPhases.includes(phase)) {
    play(audio);
  } else {
    audio.pause();
  }
}

// Owns both tracks: the looping gameplay music and the one-shot Happy Birthday
// cue that starts when the birthday card opens.
export function useRunnerMusic({ phase, preview, gameplayUrl, birthdayUrl }) {
  const [muted, setMuted] = useState(false);
  const [gameplayPlaying, setGameplayPlaying] = useState(false);
  const [birthdayPlaying, setBirthdayPlaying] = useState(false);
  const gameplay = useRef(null);
  const birthday = useRef(null);
  const hasBirthday = !preview && Boolean(birthdayUrl);

  useEffect(() => {
    syncGameplay(gameplay.current, phase);
  }, [phase]);

  function enterPhase(nextPhase) {
    syncGameplay(gameplay.current, nextPhase);
    const card = birthday.current;
    if (nextPhase === 'finished' && hasBirthday && card) {
      card.currentTime = 0;
      if (!muted) play(card);
    } else {
      card?.pause();
    }
  }

  function stopBirthday() {
    birthday.current?.pause();
  }

  function toggle() {
    const onBirthday = phase === 'finished' && hasBirthday;
    const audio = onBirthday ? birthday.current : gameplay.current;
    if (onBirthday && !muted && !birthdayPlaying) {
      play(audio);
      return;
    }
    if (!onBirthday && phase === 'review' && !muted && !gameplayPlaying) {
      syncGameplay(audio, phase);
      return;
    }
    const nextMuted = !muted;
    if (gameplay.current) gameplay.current.muted = nextMuted;
    if (birthday.current) birthday.current.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && onBirthday) play(audio);
    if (!nextMuted && !onBirthday) syncGameplay(audio, phase);
  }

  function pauseForHidden() {
    gameplay.current?.pause();
    birthday.current?.pause();
  }

  function resumeAfterHidden(currentPhase) {
    if (currentPhase === 'review') syncGameplay(gameplay.current, 'review');
    const card = birthday.current;
    if (currentPhase === 'finished' && hasBirthday && card && !card.muted
      && !card.ended && card.currentTime > 0) play(card);
  }

  return {
    muted,
    gameplayPlaying,
    birthdayPlaying,
    hasBirthday,
    gameplayRef: gameplay,
    birthdayRef: birthday,
    gameplayEvents: {
      onPlaying: () => setGameplayPlaying(true),
      onPause: () => setGameplayPlaying(false),
      onError: () => setGameplayPlaying(false),
    },
    birthdayEvents: {
      onPlaying: () => setBirthdayPlaying(true),
      onPause: () => setBirthdayPlaying(false),
      onEnded: () => setBirthdayPlaying(false),
      onError: () => setBirthdayPlaying(false),
    },
    enterPhase,
    stopBirthday,
    toggle,
    pauseForHidden,
    resumeAfterHidden,
  };
}
