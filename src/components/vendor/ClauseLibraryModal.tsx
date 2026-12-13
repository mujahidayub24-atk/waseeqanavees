import React from 'react';
import { LegalClause } from '../../types';
import { ClauseLibrary } from './ClauseLibrary';

interface ClauseLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  defaultPreviewLang?: 'ur' | 'en';
  onInsertClause?: (text: string, clause: LegalClause) => void;
  closeOnInsert?: boolean;
}

export const ClauseLibraryModal: React.FC<ClauseLibraryModalProps> = ({
  isOpen,
  onClose,
  lang,
  defaultPreviewLang,
  onInsertClause,
  closeOnInsert = true,
}) => {
  if (!isOpen) return null;

  const handleInsert = onInsertClause
    ? (text: string, clause: LegalClause) => {
        onInsertClause(text, clause);
        if (closeOnInsert) {
          onClose();
        }
      }
    : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl rounded-2xl overflow-hidden">
        <ClauseLibrary
          lang={lang}
          defaultPreviewLang={defaultPreviewLang}
          onInsertClause={handleInsert}
          onClose={onClose}
          className="h-full max-h-[90vh]"
        />
      </div>
    </div>
  );
};
