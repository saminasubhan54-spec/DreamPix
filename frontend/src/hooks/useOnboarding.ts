import { useState, useEffect } from 'react';
import { appStorage } from '../utils/storage';

export function useOnboarding() {
  const [completed, setCompleted] = useState<boolean | null>(null);
  const [selectedTool, setSelectedToolState] = useState('chatgpt');
  const [interests, setInterestsState] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
      appStorage.isOnboardingCompleted(),
      appStorage.getSelectedTool(),
      appStorage.getInterests(),
    ]).then(([isCompleted, tool, ints]) => {
      setCompleted(isCompleted);
      setSelectedToolState(tool);
      setInterestsState(ints);
    });
  }, []);

  const completeOnboarding = async (tool: string, selectedInterests: string[]) => {
    await appStorage.setSelectedTool(tool);
    await appStorage.setInterests(selectedInterests);
    await appStorage.setOnboardingCompleted();
    setSelectedToolState(tool);
    setInterestsState(selectedInterests);
    setCompleted(true);
  };

  const setSelectedTool = async (tool: string) => {
    await appStorage.setSelectedTool(tool);
    setSelectedToolState(tool);
  };

  const setInterests = async (ints: string[]) => {
    await appStorage.setInterests(ints);
    setInterestsState(ints);
  };

  return { completed, selectedTool, interests, completeOnboarding, setSelectedTool, setInterests };
}
