import React from 'react';
import {
  Scale,
  Building,
  FileText,
  AlertCircle,
  FileCheck,
  Briefcase,
  Shield,
  Users,
  Landmark,
  Scroll,
  FileSignature,
  Award,
  Handshake,
  Car,
  Home,
  Receipt,
  Banknote,
  Key,
  ClipboardCheck,
  Globe,
  Calculator,
  IdCard,
} from 'lucide-react';

export type CategoryAccent = 'amber' | 'emerald' | 'sky' | 'violet' | 'rose' | 'slate';

export const CATEGORY_ACCENTS: {
  id: CategoryAccent;
  labelEn: string;
  labelUr: string;
  swatchClass: string;
  iconBoxClass: string;
  cardBorderClass: string;
  accentTextClass: string;
}[] = [
  {
    id: 'amber',
    labelEn: 'Amber',
    labelUr: 'سنہری',
    swatchClass: 'bg-amber-400',
    iconBoxClass: 'bg-amber-400/10 border-amber-400/30 text-amber-400',
    cardBorderClass: 'hover:border-amber-400/50',
    accentTextClass: 'text-amber-400',
  },
  {
    id: 'emerald',
    labelEn: 'Emerald',
    labelUr: 'سبز',
    swatchClass: 'bg-emerald-400',
    iconBoxClass: 'bg-emerald-400/10 border-emerald-400/30 text-emerald-400',
    cardBorderClass: 'hover:border-emerald-400/50',
    accentTextClass: 'text-emerald-400',
  },
  {
    id: 'sky',
    labelEn: 'Sky',
    labelUr: 'آسمانی',
    swatchClass: 'bg-sky-400',
    iconBoxClass: 'bg-sky-400/10 border-sky-400/30 text-sky-400',
    cardBorderClass: 'hover:border-sky-400/50',
    accentTextClass: 'text-sky-400',
  },
  {
    id: 'violet',
    labelEn: 'Violet',
    labelUr: 'بنفشی',
    swatchClass: 'bg-violet-400',
    iconBoxClass: 'bg-violet-400/10 border-violet-400/30 text-violet-400',
    cardBorderClass: 'hover:border-violet-400/50',
    accentTextClass: 'text-violet-400',
  },
  {
    id: 'rose',
    labelEn: 'Rose',
    labelUr: 'سرخ',
    swatchClass: 'bg-rose-400',
    iconBoxClass: 'bg-rose-400/10 border-rose-400/30 text-rose-400',
    cardBorderClass: 'hover:border-rose-400/50',
    accentTextClass: 'text-rose-400',
  },
  {
    id: 'slate',
    labelEn: 'Slate',
    labelUr: 'سرمئی',
    swatchClass: 'bg-slate-400',
    iconBoxClass: 'bg-slate-400/10 border-slate-500/40 text-slate-300',
    cardBorderClass: 'hover:border-slate-500/60',
    accentTextClass: 'text-slate-300',
  },
];

export const getCategoryAccentClasses = (accent?: CategoryAccent | string) => {
  return CATEGORY_ACCENTS.find((a) => a.id === accent) || CATEGORY_ACCENTS[0];
};

export const AVAILABLE_ICONS = [
  { name: 'Handshake', label: 'Handshake / باہمی معاہدہ و صلح' },
  { name: 'Scale', label: 'Scale / میزان عدل و قانون' },
  { name: 'Building', label: 'Building / کرایہ داری و عمارت' },
  { name: 'Home', label: 'Home / مکان و رہائش' },
  { name: 'Car', label: 'Car / گاڑی فروخت و رسید' },
  { name: 'FileText', label: 'FileText / عمومی دستاویزات' },
  { name: 'FileCheck', label: 'FileCheck / تصدیق نامہ و بیان حلفی' },
  { name: 'FileSignature', label: 'FileSignature / اقرار نامہ و دستخط' },
  { name: 'Receipt', label: 'Receipt / بیعانہ و رقم رسید' },
  { name: 'Banknote', label: 'Banknote / قرض و مالی لین دین' },
  { name: 'Briefcase', label: 'Briefcase / کاروبار و شراکت' },
  { name: 'Shield', label: 'Shield / ضمانت و تحفظ' },
  { name: 'Users', label: 'Users / پارٹنرشپ و فیملی' },
  { name: 'Landmark', label: 'Landmark / چیمبرز و آفس' },
  { name: 'Scroll', label: 'Scroll / وثیقہ و مسودہ' },
  { name: 'Key', label: 'Key / قبضہ و حوالگی' },
  { name: 'ClipboardCheck', label: 'ClipboardCheck / کلیئرنس و NOC' },
  { name: 'Globe', label: 'Globe / بیرونِ ملک روزگار و ویزا' },
  { name: 'Award', label: 'Award / مستند اسناد' },
  { name: 'Calculator', label: 'Calculator / ٹیکس، رقبہ و وراثت کیلکولیٹرز' },
  { name: 'IdCard', label: 'IdCard / شناختی کارڈ و پاسپورٹ دستاویزات' },
];

export const getCategoryImageUrl = (
  cat?: { image_url?: string; icon_image?: string; icon_url?: string } | null
): string | undefined => {
  const url = (cat?.image_url || cat?.icon_image || cat?.icon_url || '').trim();
  return url || undefined;
};

const CategoryIconMedia: React.FC<{
  src: string;
  alt?: string;
  className?: string;
  fallback: React.ReactNode;
}> = ({ src, alt = '', className = '', fallback }) => {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    setFailed(false);
  }, [src]);
  if (failed || !src) return <>{fallback}</>;
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const renderCategoryIcon = (iconName: string, className = 'w-5 h-5', iconImage?: string) => {
  const fallbackNode = (() => {
    switch (iconName) {
      case 'Handshake':
        return <Handshake className={className} />;
      case 'Scale':
        return <Scale className={className} />;
      case 'Building':
        return <Building className={className} />;
      case 'Home':
        return <Home className={className} />;
      case 'Car':
        return <Car className={className} />;
      case 'FileText':
        return <FileText className={className} />;
      case 'FileCheck':
        return <FileCheck className={className} />;
      case 'AlertCircle':
        return <AlertCircle className={className} />;
      case 'Briefcase':
        return <Briefcase className={className} />;
      case 'Shield':
        return <Shield className={className} />;
      case 'Users':
        return <Users className={className} />;
      case 'Landmark':
        return <Landmark className={className} />;
      case 'Scroll':
        return <Scroll className={className} />;
      case 'FileSignature':
        return <FileSignature className={className} />;
      case 'Receipt':
        return <Receipt className={className} />;
      case 'Banknote':
        return <Banknote className={className} />;
      case 'Key':
        return <Key className={className} />;
      case 'ClipboardCheck':
        return <ClipboardCheck className={className} />;
      case 'Globe':
      case 'Globe2':
        return <Globe className={className} />;
      case 'Award':
        return <Award className={className} />;
      case 'Calculator':
        return <Calculator className={className} />;
      case 'IdCard':
        return <IdCard className={className} />;
      default:
        return <FileText className={className} />;
    }
  })();

  if (iconImage && iconImage.trim()) {
    return (
      <CategoryIconMedia
        src={iconImage.trim()}
        className={`${className} rounded-md object-cover brightness-[1.06] contrast-[1.06] saturate-[1.1] shrink-0`}
        fallback={fallbackNode}
      />
    );
  }
  return fallbackNode;
};
