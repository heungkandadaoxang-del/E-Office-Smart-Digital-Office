import React, { useState, useMemo } from 'react';
import { Building2, Plus, Search, Check } from 'lucide-react';
import { useEOffice } from '../../context/EOfficeContext';
import { OrganizationEntry } from '../../types';

interface OrganizationPickerProps {
  value: string;
  onChange: (orgName: string, orgEntry?: OrganizationEntry) => void;
  placeholder?: string;
}

export const OrganizationPicker: React.FC<OrganizationPickerProps> = ({
  value,
  onChange,
  placeholder,
}) => {
  const { organizations, addOrganization, language, t } = useEOffice();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [newNameLo, setNewNameLo] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newEmail, setNewEmail] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter(
      (o) =>
        o.name.en.toLowerCase().includes(q) ||
        o.name.lo.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q)
    );
  }, [organizations, query]);

  const handleQuickAdd = () => {
    if (!newNameEn.trim() && !newNameLo.trim()) return;
    const created = addOrganization({
      code: (newCode.trim() || 'ORG').toUpperCase(),
      name: {
        lo: newNameLo.trim() || newNameEn.trim(),
        en: newNameEn.trim() || newNameLo.trim(),
      },
      contactPerson: 'Registry Desk',
      email: newEmail.trim() || 'registry@partner.gov.la',
      phone: '+856 21 000 000',
      address: 'Vientiane Capital',
    });
    onChange(created.name[language], created);
    setAdding(false);
    setOpen(false);
    setNewNameLo('');
    setNewNameEn('');
    setNewCode('');
    setNewEmail('');
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onChange(e.target.value);
              setQuery(e.target.value);
              setOpen(true);
            }}
            placeholder={placeholder || t.edoc.orgPickerPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:border-[#1E4FD8] focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setAdding((v) => !v);
          }}
          className="px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-blue-50 text-xs font-medium text-[#1E4FD8] flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {t.edoc.addOrgBtn}
        </button>
      </div>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-2 max-h-72 overflow-y-auto">
          {adding ? (
            <div className="p-2 space-y-2">
              <p className="text-xs font-semibold text-slate-700">{t.edoc.addOrgBtn}</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Code (e.g. MOE)"
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
                />
                <input
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Email"
                  className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
                />
              </div>
              <input
                value={newNameLo}
                onChange={(e) => setNewNameLo(e.target.value)}
                placeholder="ຊື່ອົງກອນ (ລາວ)"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
              />
              <input
                value={newNameEn}
                onChange={(e) => setNewNameEn(e.target.value)}
                placeholder="Organization Name (EN)"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 text-slate-600"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="px-3 py-1 text-xs rounded-lg bg-[#1E4FD8] text-white font-medium"
                >
                  {t.common.save}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="relative mb-1.5">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.documents.search}
                  className="w-full pl-8 pr-2 py-1.5 text-xs rounded-lg bg-slate-50 border border-slate-200 outline-none"
                />
              </div>
              <div className="space-y-0.5">
                {filtered.map((org) => {
                  const selected = value === org.name[language] || value === org.name.en;
                  return (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => {
                        onChange(org.name[language], org);
                        setOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-blue-50 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          <span className="text-[#1E4FD8] font-mono mr-1.5">[{org.code}]</span>
                          {org.name[language]}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {org.contactPerson} · {org.email}
                        </p>
                      </div>
                      {selected && <Check className="w-4 h-4 text-[#1E4FD8] shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <div className="pt-1.5 mt-1 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-[11px] text-slate-500 hover:text-slate-700 px-2 py-1"
                >
                  {t.common.close}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
