export interface MoodItem {
  id: string;
  label: string;
  icon: string;
}

export interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}
