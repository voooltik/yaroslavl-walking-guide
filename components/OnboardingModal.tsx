import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { OnboardingStep } from '../utils/onboardingService';

interface OnboardingModalProps {
  isOpen: boolean;
  steps: OnboardingStep[];
  onComplete: () => void;
  onSkip: () => void;
}

export function OnboardingModal({ isOpen, steps, onComplete, onSkip }: OnboardingModalProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const currentStep = steps[currentStepIndex];
  const isLastStep = currentStepIndex === steps.length - 1;

  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStepIndex(prev => Math.max(0, prev - 1));
  };

  if (!isOpen || !currentStep) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-modal-backdrop bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="z-modal"
        >
          <Card className="relative max-w-sm w-full bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl">
            {/* Close button */}
            <button
              onClick={onSkip}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-accent/50 transition-colors z-10"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>

            {/* Content */}
            <div className="p-6 pt-8 text-center space-y-6">
              {/* Icon */}
              {currentStep.icon && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", damping: 15 }}
                  className="text-6xl mx-auto"
                >
                  {currentStep.icon}
                </motion.div>
              )}

              {/* Title */}
              <motion.h3
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl font-semibold text-foreground"
              >
                {currentStep.title}
              </motion.h3>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-muted-foreground leading-relaxed"
              >
                {currentStep.description}
              </motion.p>

              {/* Progress dots */}
              {steps.length > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex justify-center space-x-2"
                >
                  {steps.map((_, index) => (
                    <div
                      key={index}
                      className={`h-2 w-2 rounded-full transition-all duration-300 ${
                        index === currentStepIndex 
                          ? 'bg-primary w-6' 
                          : index < currentStepIndex 
                            ? 'bg-primary/50' 
                            : 'bg-muted'
                      }`}
                    />
                  ))}
                </motion.div>
              )}

              {/* Action buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex gap-3 pt-2"
              >
                {currentStepIndex > 0 && (
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    className="flex-1 rounded-2xl"
                  >
                    Назад
                  </Button>
                )}
                
                <Button
                  onClick={handleNext}
                  className="flex-1 rounded-2xl bg-primary hover:bg-primary/90"
                >
                  {isLastStep ? 'Понятно!' : 'Далее'}
                </Button>
                
                {!isLastStep && (
                  <Button
                    variant="ghost"
                    onClick={onSkip}
                    className="flex-1 rounded-2xl"
                  >
                    Пропустить
                  </Button>
                )}
              </motion.div>

              {/* Skip all hint */}
              {steps.length > 1 && currentStepIndex === 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-xs text-muted-foreground"
                >
                  Совет: вы можете пропустить обучение и изучить всё самостоятельно
                </motion.p>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}