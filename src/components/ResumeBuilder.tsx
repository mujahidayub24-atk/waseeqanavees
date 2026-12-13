import React from 'react';
import { ResumeBuilderModal } from './resume/ResumeBuilderModal';

interface ResumeBuilderProps {
  onBack: () => void;
  lang: 'ur' | 'en';
}

export const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ onBack, lang }) => {
  return <ResumeBuilderModal isOpen={true} onClose={onBack} lang={lang} />;
};
