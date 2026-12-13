import React from 'react';
import { PortalSettings, User } from '../types';
import { QrPrintPortal } from './qrprint/QrPrintPortal';

interface QrPrintStudioProps {
  onBack: () => void;
  lang: 'ur' | 'en';
  settings: PortalSettings;
  currentUser?: User | null;
  initialShopCode?: string;
  embedded?: boolean;
}

export const QrPrintStudio: React.FC<QrPrintStudioProps> = ({
  onBack,
  lang,
  settings,
  currentUser = null,
  initialShopCode,
  embedded = false,
}) => {
  return (
    <QrPrintPortal
      onClose={onBack}
      lang={lang}
      settings={settings}
      currentUser={currentUser}
      initialShopCode={initialShopCode}
      embedded={embedded}
    />
  );
};
