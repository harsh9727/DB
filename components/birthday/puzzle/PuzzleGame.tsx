'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import Image from 'next/image';
import { PuzzlePieceData, PuzzleBoardSlot, PuzzleGameStatus } from '@/lib/puzzle/puzzleTypes';
import {
  createInitialPieces,
  createInitialBoardSlots,
  shufflePieceIds,
  TOTAL_PIECES,
} from '@/lib/puzzle/puzzleUtils';
import { puzzleAudio } from '@/lib/puzzle/puzzleAudio';
import { PuzzleIntro } from './PuzzleIntro';
import { PuzzleBoard } from './PuzzleBoard';
import { PuzzlePiece } from './PuzzlePiece';
import { PuzzleProgress } from './PuzzleProgress';
import { PuzzleCompletion } from './PuzzleCompletion';
import { useSiteContent } from '../SiteContentContext';

interface PuzzleGameProps {
  photoUrl?: string;
  backgroundUrl?: string;
  onNext?: () => void;
  hasNextStep?: boolean;
}

export function PuzzleGame({
  photoUrl = '/images/puzzle-photo.jpg',
  onNext,
}: PuzzleGameProps) {
  const { puzzle } = useSiteContent();
  const [status, setStatus] = useState<PuzzleGameStatus>('intro');
  const [pieces, setPieces] = useState<PuzzlePieceData[]>(() => createInitialPieces());
  const [boardSlots, setBoardSlots] = useState<PuzzleBoardSlot[]>(() => createInitialBoardSlots());
  const [trayPieceIds, setTrayPieceIds] = useState<number[]>(() =>
    shufflePieceIds([0, 1, 2, 3, 4, 5, 6, 7, 8])
  );

  // Drag state
  const [draggedPieceId, setDraggedPieceId] = useState<number | null>(null);
  const [dragPointerPos, setDragPointerPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredSlotIndex, setHoveredSlotIndex] = useState<number | null>(null);

  // Tap-to-select accessible state
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);

  // Hint peek state
  const [isPeeking, setIsPeeking] = useState<boolean>(false);

  // Completion sequence state
  const [isAllCompleted, setIsAllCompleted] = useState<boolean>(false);
  const [showCompletionModal, setShowCompletionModal] = useState<boolean>(false);

  const boardRef = useRef<HTMLDivElement | null>(null);

  // Restart puzzle
  const handleRestart = useCallback(() => {
    const initialPieces = createInitialPieces();
    const initialSlots = createInitialBoardSlots();
    const shuffled = shufflePieceIds([0, 1, 2, 3, 4, 5, 6, 7, 8]);

    setPieces(initialPieces);
    setBoardSlots(initialSlots);
    setTrayPieceIds(shuffled);
    setDraggedPieceId(null);
    setSelectedPieceId(null);
    setHoveredSlotIndex(null);
    setIsAllCompleted(false);
    setShowCompletionModal(false);
    setIsPeeking(false);
  }, []);

  // Check completion count
  const completedCount = boardSlots.filter((slot) => slot.placedPieceId !== null).length;

  // Handle successful piece placement
  const placePieceIntoSlot = useCallback(
    (pieceId: number, slotIndex: number) => {
      // Validate correct match
      if (pieceId !== slotIndex) {
        puzzleAudio.playMismatch();
        setSelectedPieceId(null);
        return false;
      }

      // Check slot not occupied
      if (boardSlots[slotIndex].placedPieceId !== null) {
        puzzleAudio.playMismatch();
        setSelectedPieceId(null);
        return false;
      }

      // Snap piece into slot!
      puzzleAudio.playSnap();

      setPieces((prev) =>
        prev.map((p) =>
          p.id === pieceId ? { ...p, currentSlotIndex: slotIndex, isPlacedCorrectly: true } : p
        )
      );

      setBoardSlots((prev) =>
        prev.map((slot) =>
          slot.index === slotIndex ? { ...slot, placedPieceId: pieceId } : slot
        )
      );

      setTrayPieceIds((prev) => prev.filter((id) => id !== pieceId));
      setSelectedPieceId(null);

      // Check if this was the last remaining piece
      const newCompletedCount = completedCount + 1;
      if (newCompletedCount === TOTAL_PIECES) {
        setIsAllCompleted(true);
        puzzleAudio.playCelebration();

        // Confetti burst
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f43f5e', '#fb7185', '#ffe4e6', '#d4af37', '#ffffff'],
        });

        // Reveal complete modal after brief pause
        setTimeout(() => {
          setShowCompletionModal(true);
        }, 1200);
      }

      return true;
    },
    [boardSlots, completedCount]
  );

  // Pointer drag start
  const handlePointerDownPiece = (e: React.PointerEvent, pieceId: number) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    setDraggedPieceId(pieceId);
    setSelectedPieceId(pieceId);
    setDragPointerPos({ x: e.clientX, y: e.clientY });
  };

  // Pointer move global tracking
  useEffect(() => {
    if (draggedPieceId === null) return;

    const handlePointerMove = (e: PointerEvent) => {
      setDragPointerPos({ x: e.clientX, y: e.clientY });

      // Hit test board slots
      if (boardRef.current) {
        const boardRect = boardRef.current.getBoundingClientRect();
        if (
          e.clientX >= boardRect.left &&
          e.clientX <= boardRect.right &&
          e.clientY >= boardRect.top &&
          e.clientY <= boardRect.bottom
        ) {
          const slotElements = boardRef.current.querySelectorAll('[data-slot-index]');
          let foundSlot: number | null = null;

          slotElements.forEach((el) => {
            const rect = el.getBoundingClientRect();
            if (
              e.clientX >= rect.left &&
              e.clientX <= rect.right &&
              e.clientY >= rect.top &&
              e.clientY <= rect.bottom
            ) {
              const idx = parseInt(el.getAttribute('data-slot-index') || '-1', 10);
              if (idx >= 0 && boardSlots[idx].placedPieceId === null) {
                foundSlot = idx;
              }
            }
          });

          setHoveredSlotIndex(foundSlot);
          return;
        }
      }

      setHoveredSlotIndex(null);
    };

    const handlePointerUp = () => {
      if (hoveredSlotIndex !== null) {
        placePieceIntoSlot(draggedPieceId, hoveredSlotIndex);
      } else {
        setSelectedPieceId(null);
      }

      setDraggedPieceId(null);
      setHoveredSlotIndex(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggedPieceId, hoveredSlotIndex, boardSlots, placePieceIntoSlot]);

  // Tap-to-select accessible piece placement
  const handleSlotClick = (slotIndex: number) => {
    if (selectedPieceId !== null) {
      placePieceIntoSlot(selectedPieceId, slotIndex);
    }
  };

  const handleTrayPieceClick = (pieceId: number) => {
    if (selectedPieceId === pieceId) {
      setSelectedPieceId(null);
    } else {
      setSelectedPieceId(pieceId);
    }
  };

  const handleUnlockMemories = () => {
    if (onNext) {
      onNext();
    }
  };

  // 1. Intro Screen (inherits Screen 1 master burgundy background from BirthdayExperience)
  if (status === 'intro') {
    return (
      <div className="relative h-full w-full overflow-hidden select-none bg-transparent">
        <PuzzleIntro photoUrl={photoUrl} onStartGame={() => setStatus('playing')} />
      </div>
    );
  }

  // 2. Active Puzzle Game Screen (inherits Screen 1 master burgundy background from BirthdayExperience)
  return (
    <div
      style={{
        paddingTop: 'max(3.5rem, calc(env(safe-area-inset-top) + 3rem))',
        paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
      }}
      className="relative flex h-full w-full flex-col justify-between overflow-y-auto overflow-x-hidden px-3 sm:px-6 select-none bg-transparent"
    >

      {/* Top Header Section */}
      <div className="relative z-10 flex flex-col items-center pt-0.5 sm:pt-2 text-center flex-shrink-0">
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-playfair italic text-[clamp(1.05rem,4.5vw,1.5rem)] font-bold text-cream-50 text-glow leading-tight"
        >
          {puzzle.gameHeading}
        </motion.h2>
        <p className="text-[11px] sm:text-sm font-light text-rose-200/85 mt-0.5">
          {puzzle.gameSubtitle}
        </p>
      </div>

      {/* Center 3x3 Puzzle Board (Gift Box Theme) */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-1 flex-shrink-0">
        <PuzzleBoard
          ref={boardRef}
          slots={boardSlots}
          pieces={pieces}
          photoUrl={photoUrl}
          hoveredSlotIndex={hoveredSlotIndex}
          isAllCompleted={isAllCompleted}
          onSlotClick={handleSlotClick}
        />

        {/* Peek Original Image Overlay Modal */}
        <AnimatePresence>
          {isPeeking && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => setIsPeeking(false)}
              className="absolute z-40 flex flex-col items-center justify-center rounded-2xl bg-burgundy-950/95 p-3 shadow-2xl border-2 border-champagne-gold/70 backdrop-blur-md cursor-pointer"
            >
              <div className="relative h-40 w-52 sm:h-56 sm:w-72 overflow-hidden rounded-xl border border-white/20">
                <Image src={photoUrl} alt="Original Reference" fill className="object-cover" />
              </div>
              <span className="text-[11px] text-rose-200/80 mt-2">Tap anywhere to close peek</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Shuffled Pieces Tray & Progress (NO Scrollbar, clean wrapped grid) */}
      <div className="relative z-10 flex flex-col items-center pb-1 sm:pb-3 gap-1.5 sm:gap-2 flex-shrink-0">
        {/* Shuffled Pieces Tray */}
        <div className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 max-w-md w-full rounded-2xl p-1.5 sm:p-2.5 glass-romantic border border-rose-300/35 shadow-xl min-h-[52px] sm:min-h-[68px]">
          {trayPieceIds.length > 0 ? (
            trayPieceIds.map((id) => (
              <PuzzlePiece
                key={id}
                piece={pieces[id]}
                photoUrl={photoUrl}
                isDragging={draggedPieceId === id}
                isSelected={selectedPieceId === id}
                onPointerDown={(e) => handlePointerDownPiece(e, id)}
                onClick={() => handleTrayPieceClick(id)}
                className="h-9 w-12 min-[380px]:h-10 min-[380px]:w-[52px] sm:h-12 sm:w-16 aspect-[4/3] flex-shrink-0"
              />
            ))
          ) : (
            <div className="flex items-center gap-2 py-1 text-xs text-rose-200/80 italic">
              <span>All pieces have found their place! ✨</span>
            </div>
          )}
        </div>

        {/* Progress & Controls */}
        <PuzzleProgress
          completedCount={completedCount}
          totalPieces={TOTAL_PIECES}
          onRestart={handleRestart}
          onTogglePeek={() => setIsPeeking((prev) => !prev)}
          isPeeking={isPeeking}
        />
      </div>

      {/* Floating Dragged Piece Preview following pointer */}
      {draggedPieceId !== null && (
        <div
          style={{
            position: 'fixed',
            left: `${dragPointerPos.x}px`,
            top: `${dragPointerPos.y}px`,
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        >
          <PuzzlePiece
            piece={pieces[draggedPieceId]}
            photoUrl={photoUrl}
            isDragging={true}
            className="h-16 w-20 sm:h-20 sm:w-24 aspect-[4/3] shadow-2xl ring-2 ring-rose-400 scale-110"
          />
        </div>
      )}

      {/* Completion Modal when All 9 Pieces Solved */}
      <AnimatePresence>
        {showCompletionModal && (
          <PuzzleCompletion photoUrl={photoUrl} onNext={handleUnlockMemories} />
        )}
      </AnimatePresence>
    </div>
  );
}
