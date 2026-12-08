import React from 'react';
import { Lock, Shield, ShieldAlert, Globe } from 'lucide-react';
import { ConfidentialityLevel } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

export const CONFIDENTIALITY_OPTION_SYMBOL: Record<ConfidentialityLevel, string> = {
  public: '🌐',
  internal: '🛡️',
  confidential: '🔒',
  secret: '🔐',
};

const styles: Record<ConfidentialityLevel, string> = {
  public: 'bg-slate-100 text-slate-600 border-slate-200',
  internal: 'bg-blue-50 text-blue-700 border-blue-200',
  confidential: 'bg-amber-50 text-amber-800 border-amber-300',
  secret: 'bg-rose-50 text-rose-700 border-rose-300',
};

const iconColorStyles: Record<ConfidentialityLevel | 'all', string> = {
  all: 'text-slate-400',
  public: 'text-slate-500',
  internal: 'text-blue-600',
  confidential: 'text-amber-600',
  secret: 'text-rose-600',
};

export const ConfidentialityIcon: React.FC<{
  level: ConfidentialityLevel | 'all';
  className?: string;
}> = ({ level, className = 'w-3.5 h-3.5' }) => {
  const color = iconColorStyles[level];
  if (level === 'secret') {
    return <ShieldAlert className={`${className} ${color} shrink-0`} aria-hidden="true" />;
  }
  if (level === 'confidential') {
    return <Lock className={`${className} ${color} shrink-0`} aria-hidden="true" />;
  }
  if (level === 'internal') {
    return <Shield className={`${className} ${color} shrink-0`} aria-hidden="true" />;
  }
  return <Globe className={`${className} ${color} shrink-0`} aria-hidden="true" />;
};

interface ConfidentialityBadgeProps {
  level?: ConfidentialityLevel;
  confidential?: boolean;
  size?: 'xs' | 'sm';
}

export const ConfidentialityBadge: React.FC<ConfidentialityBadgeProps> = ({
  level,
  confidential,
  size = 'xs',
}) => {
  const { t } = useEOffice();
  const resolved: ConfidentialityLevel =
    level || (confidential ? 'confidential' : 'public');

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold border rounded-full whitespace-nowrap ${
        styles[resolved]
      } ${size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'}`}
    >
      <ConfidentialityIcon
        level={resolved}
        className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'}
      />
      <span>{t.edoc.confidentiality[resolved]}</span>
    </span>
  );
};
