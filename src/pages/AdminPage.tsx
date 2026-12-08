import React, { useState, useMemo } from 'react';
import {
  Users,
  Shield,
  Building2,
  Settings,
  ClipboardList,
  Plus,
  Trash2,
  ShieldCheck,
  Search,
  Server,
  Lock,
  Landmark,
  FileCode2,
  KeyRound,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { DocCategory, UserRole, RbacMatrix } from '../types';
import { roleLabels, useTranslation } from '../i18n';
import { AuditTrail } from '../components/edoc';

export type AdminSubTab =
  | 'users'
  | 'roles'
  | 'structure'
  | 'organizations'
  | 'templates'
  | 'access'
  | 'recycle'
  | 'settings'
  | 'audit';

const ALL_ROLES: UserRole[] = [
  'creator',
  'reviewer',
  'approver',
  'director',
  'registrar',
  'legal_finance',
  'auditor',
  'admin',
];

interface AdminPageProps {
  initialTab?: AdminSubTab;
}

export const AdminPage: React.FC<AdminPageProps> = ({ initialTab = 'users' }) => {
  const {
    currentUser,
    users,
    departments,
    docCategories,
    documents,
    organizations,
    letterTemplates,
    accessRequests,
    rbac,
    settings,
    auditLogs,
    addUser,
    updateUser,
    deleteUser,
    addDepartment,
    deleteDepartment,
    addDocCategory,
    deleteDocCategory,
    addOrganization,
    deleteOrganization,
    addLetterTemplate,
    deleteLetterTemplate,
    resolveAccessRequest,
    restoreDeletedDocument,
    purgeDeletedDocument,
    toggleRbacPermission,
    updateSettings,
    resetDemoData,
    setShow2FAModal,
    getDepartmentName,
    openDocument,
  } = useEOffice();
  const { language, t, formatNumber, getDocTitle } = useTranslation();

  const [tab, setTab] = useState<AdminSubTab>(initialTab);

  // User search & filter
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | UserRole>('all');

  // Add User Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('creator');
  const [newDept, setNewDept] = useState(departments[0]?.id || 'dept-admin');
  const [newPos, setNewPos] = useState('');

  // Add Dept / Doc Category
  const [deptCode, setDeptCode] = useState('');
  const [deptEn, setDeptEn] = useState('');
  const [deptLo, setDeptLo] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [newCatLo, setNewCatLo] = useState('');

  // Add Organization
  const [orgCode, setOrgCode] = useState('');
  const [orgLo, setOrgLo] = useState('');
  const [orgEn, setOrgEn] = useState('');
  const [orgEmail, setOrgEmail] = useState('');
  const [orgContact, setOrgContact] = useState('');

  // Add Letter Template
  const [tplNameLo, setTplNameLo] = useState('');
  const [tplNameEn, setTplNameEn] = useState('');
  const [tplCategory, setTplCategory] = useState<DocCategory>('outgoing');
  const [tplBodyLo, setTplBodyLo] = useState('');
  const [tplBodyEn, setTplBodyEn] = useState('');

  // Settings & Auto-numbering local draft
  const [orgNameLo, setOrgNameLo] = useState(settings.organizationName.lo);
  const [orgNameEn, setOrgNameEn] = useState(settings.organizationName.en);
  const [prefix, setPrefix] = useState(settings.docNumberPrefix);
  const [timeoutMin, setTimeoutMin] = useState(settings.sessionTimeoutMinutes);
  const [req2FA, setReq2FA] = useState(settings.require2FAForSigners);
  const [numConfig, setNumConfig] = useState(settings.numberingConfig);

  const permLabels: Array<{ key: keyof RbacMatrix[string]; label: string }> = [
    { key: 'viewDoc', label: language === 'lo' ? 'ເບິ່ງເອກະສານ' : 'View Documents' },
    { key: 'createDoc', label: t.admin.permCreateDoc },
    { key: 'editDoc', label: t.edoc.editDocBtn },
    { key: 'routeDoc', label: language === 'lo' ? 'ສົ່ງຕໍ່ / ມອບໝາຍ' : 'Route / Assign' },
    { key: 'approveDoc', label: t.admin.permApproveDoc },
    { key: 'signDoc', label: t.admin.permSignDoc },
    { key: 'assignDocNumber', label: t.admin.permAssignDocNumber },
    { key: 'dispatchDoc', label: t.categoryDocs.markSentBtn },
    { key: 'archiveDoc', label: t.admin.permArchiveDoc },
    { key: 'deleteDoc', label: t.common.delete },
    { key: 'exportDoc', label: t.edoc.bulkExport },
    { key: 'viewConfidential', label: t.edoc.confidentiality.secret },
    { key: 'manageWorkflows', label: t.admin.permManageWorkflows },
    { key: 'manageUsers', label: t.admin.permManageUsers },
    { key: 'viewAuditLog', label: t.admin.permViewAuditLog },
  ];

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.position.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  const deletedDocs = useMemo(() => documents.filter((d) => d.isDeleted), [documents]);
  const pendingAccessCount = accessRequests.filter((r) => r.status === 'pending').length;

  if (
    currentUser?.role !== 'admin' &&
    currentUser?.role !== 'registrar' &&
    currentUser?.role !== 'auditor'
  ) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-lg mx-auto">
        <Lock className="w-10 h-10 text-slate-400 mx-auto" />
        <h2 className="mt-3 text-base font-bold text-slate-900">{t.admin.accessRequiredTitle}</h2>
        <p className="mt-1 text-xs text-slate-500">{t.admin.accessRequiredDesc}</p>
      </div>
    );
  }

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    addUser({
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      departmentId: newDept,
      position: newPos.trim() || roleLabels[newRole][language],
      status: 'active',
      twoFactorEnabled: false,
    });
    setNewName('');
    setNewEmail('');
    setNewPos('');
  };

  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptCode.trim() || !deptEn.trim()) return;
    addDepartment(deptCode.trim(), deptEn.trim(), deptLo.trim());
    setDeptCode('');
    setDeptEn('');
    setDeptLo('');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatEn.trim() && !newCatLo.trim()) return;
    addDocCategory(newCatEn.trim(), newCatLo.trim());
    setNewCatEn('');
    setNewCatLo('');
  };

  const handleAddOrg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgCode.trim() || !orgEn.trim()) return;
    addOrganization({
      code: orgCode.trim().toUpperCase(),
      name: { lo: orgLo.trim() || orgEn.trim(), en: orgEn.trim() },
      contactPerson: orgContact.trim() || 'Registry Office',
      email: orgEmail.trim(),
      phone: '',
      address: '',
    });
    setOrgCode('');
    setOrgLo('');
    setOrgEn('');
    setOrgEmail('');
    setOrgContact('');
  };

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplNameEn.trim() && !tplNameLo.trim()) return;
    addLetterTemplate({
      name: { lo: tplNameLo.trim() || tplNameEn.trim(), en: tplNameEn.trim() || tplNameLo.trim() },
      category: tplCategory,
      docType: 'official',
      header: settings.organizationName[language],
      footer: 'E-Office Digital Registry',
      bodyTemplate: {
        lo: tplBodyLo.trim() || 'ຮຽນ: {{recipient_org}}\nເລື່ອງ: ...\nວັນທີ: {{date}}',
        en: tplBodyEn.trim() || 'To: {{recipient_org}}\nSubject: ...\nDate: {{date}}',
      },
      mergeFields: ['{{doc_no}}', '{{date}}', '{{recipient_org}}', '{{signer}}', '{{department}}'],
    });
    setTplNameLo('');
    setTplNameEn('');
    setTplBodyLo('');
    setTplBodyEn('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: {
        lo: orgNameLo.trim() || settings.organizationName.lo,
        en: orgNameEn.trim() || settings.organizationName.en,
      },
      docNumberPrefix: prefix,
      sessionTimeoutMinutes: Number(timeoutMin) || 30,
      require2FAForSigners: req2FA,
      numberingConfig: numConfig,
    });
  };

  const tabs: Array<{
    id: AdminSubTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'users', label: `${t.admin.users} (${users.length})`, icon: Users },
    { id: 'roles', label: t.admin.roles, icon: Shield },
    { id: 'structure', label: t.admin.structure, icon: Building2 },
    { id: 'organizations', label: t.edoc.orgDirectoryTab, icon: Landmark },
    { id: 'templates', label: t.edoc.templatesTab, icon: FileCode2 },
    { id: 'access', label: t.edoc.accessRequestsTab, icon: KeyRound, badge: pendingAccessCount },
    { id: 'recycle', label: t.edoc.recycleBinTab, icon: Trash2, badge: deletedDocs.length },
    { id: 'settings', label: t.admin.settings, icon: Settings },
    { id: 'audit', label: t.admin.auditLog, icon: ClipboardList },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.admin.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.admin.subtitle}</p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit max-w-full overflow-x-auto">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: USERS (8 Roles, 40 seeded users with search & role filter) */}
      {tab === 'users' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddUser}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.admin.fullNamePlaceholder}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="official@eoffice.gov.la"
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
            />
            <input
              type="text"
              value={newPos}
              onChange={(e) => setNewPos(e.target.value)}
              placeholder={t.admin.positionPlaceholder}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabels[r][language]}
                </option>
              ))}
            </select>
            <select
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addUser}</span>
            </button>
          </form>

          {/* Search & Role Filter */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-xs flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t.documents.search}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value as 'all' | UserRole)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="all">{t.documents.allDocs}</option>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabels[r][language]}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t.admin.colUser}</th>
                    <th className="py-3 px-4">{t.admin.colRole}</th>
                    <th className="py-3 px-4">{t.admin.colDepartment}</th>
                    <th className="py-3 px-4">{t.admin.col2FA}</th>
                    <th className="py-3 px-4">{t.admin.colStatus}</th>
                    <th className="py-3 px-4 text-right">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span
                            className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                            style={{ backgroundColor: u.avatarColor }}
                          >
                            {u.initials}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{u.name}</p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          onChange={(e) => updateUser(u.id, { role: e.target.value as UserRole })}
                          aria-label={`${t.admin.colRole}: ${u.name}`}
                          className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {roleLabels[r][language]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">{getDepartmentName(u.departmentId)}</td>
                      <td className="py-3 px-4 text-xs">
                        <span className={u.twoFactorEnabled ? 'text-[#15803D] font-semibold' : 'text-slate-400'}>
                          {u.twoFactorEnabled ? t.admin.enabled : t.admin.off}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            updateUser(u.id, { status: u.status === 'active' ? 'inactive' : 'active' })
                          }
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                            u.status === 'active'
                              ? 'bg-[#22A06B]/12 text-[#15803D]'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {u.status === 'active' ? t.admin.active : t.admin.inactive}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          disabled={u.id === currentUser?.id}
                          onClick={() => deleteUser(u.id)}
                          aria-label={`${t.common.delete} ${u.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RBAC MATRIX (8 Roles x 15 Permissions) */}
      {tab === 'roles' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">{t.admin.rbacTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.admin.rbacDesc}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold text-slate-600">
                  <th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">{t.admin.colPermission}</th>
                  {ALL_ROLES.map((role) => (
                    <th key={role} className="py-3 px-3 text-center whitespace-nowrap">
                      {roleLabels[role][language]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {permLabels.map((perm) => (
                  <tr key={perm.key} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-semibold text-slate-800 sticky left-0 bg-white whitespace-nowrap">
                      {perm.label}
                    </td>
                    {ALL_ROLES.map((role) => (
                      <td key={role} className="py-3 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(rbac[role]?.[perm.key])}
                          onChange={() => toggleRbacPermission(role, perm.key)}
                          aria-label={`${roleLabels[role][language]} - ${perm.label}`}
                          className="w-4 h-4 rounded border-slate-300 text-[#1E4FD8] focus:ring-[#1E4FD8] cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: DEPARTMENTS & DOC CATEGORIES */}
      {tab === 'structure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {t.admin.departmentsTitle} ({formatNumber(departments.length)})
            </h2>
            <form onSubmit={handleAddDept} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                placeholder={t.admin.codePlaceholder}
                value={deptCode}
                onChange={(e) => setDeptCode(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="text"
                required
                placeholder={t.admin.nameEnPlaceholder}
                value={deptEn}
                onChange={(e) => setDeptEn(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="text"
                placeholder={t.admin.nameLoPlaceholder}
                value={deptLo}
                onChange={(e) => setDeptLo(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="sm:col-span-3 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold"
              >
                {t.admin.addDepartment}
              </button>
            </form>
            <ul className="divide-y divide-slate-100">
              {departments.map((d) => (
                <li key={d.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="font-mono font-bold text-[#1E4FD8] mr-2">{d.code}</span>
                    <span className="font-semibold text-slate-900">{d.name[language]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteDepartment(d.id)}
                    aria-label={t.common.delete}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              {t.admin.categoriesTitle} ({formatNumber(docCategories.length)})
            </h2>
            <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={newCatLo}
                onChange={(e) => setNewCatLo(e.target.value)}
                placeholder={t.admin.categoryLoPlaceholder}
                className="sm:col-span-5 px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <input
                type="text"
                value={newCatEn}
                onChange={(e) => setNewCatEn(e.target.value)}
                placeholder={t.admin.categoryEnPlaceholder}
                className="sm:col-span-5 px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold"
              >
                {t.admin.addBtn}
              </button>
            </form>
            <ul className="divide-y divide-slate-100">
              {docCategories.map((cat) => (
                <li key={cat.id} className="py-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{cat.name[language]}</span>
                  <button
                    type="button"
                    onClick={() => deleteDocCategory(cat.id)}
                    aria-label={t.common.delete}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* TAB 4: ORGANIZATION DIRECTORY */}
      {tab === 'organizations' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddOrg}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
          >
            <input
              type="text"
              required
              value={orgCode}
              onChange={(e) => setOrgCode(e.target.value)}
              placeholder="MOF / MOIC"
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 font-mono"
            />
            <input
              type="text"
              value={orgLo}
              onChange={(e) => setOrgLo(e.target.value)}
              placeholder={t.admin.nameLoPlaceholder}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <input
              type="text"
              required
              value={orgEn}
              onChange={(e) => setOrgEn(e.target.value)}
              placeholder={t.admin.nameEnPlaceholder}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <input
              type="text"
              value={orgContact}
              onChange={(e) => setOrgContact(e.target.value)}
              placeholder={language === 'lo' ? 'ຜູ້ປະສານງານ' : 'Contact person'}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <input
              type="email"
              value={orgEmail}
              onChange={(e) => setOrgEmail(e.target.value)}
              placeholder="registry@org.gov.la"
              className="px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>{t.edoc.addOrgBtn}</span>
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Organization</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">{t.admin.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {organizations.map((org) => (
                  <tr key={org.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-4 font-mono font-bold text-[#1E4FD8]">{org.code}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{org.name[language]}</td>
                    <td className="py-3 px-4 text-slate-600">{org.contactPerson || '—'}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{org.email || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => deleteOrganization(org.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: LETTER TEMPLATES */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddTemplate}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">{t.edoc.addTemplateBtn}</h2>
            <input
              type="text"
              value={tplNameLo}
              onChange={(e) => setTplNameLo(e.target.value)}
              placeholder={t.admin.nameLoPlaceholder}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <input
              type="text"
              required
              value={tplNameEn}
              onChange={(e) => setTplNameEn(e.target.value)}
              placeholder={t.admin.nameEnPlaceholder}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
            />
            <select
              value={tplCategory}
              onChange={(e) => setTplCategory(e.target.value as DocCategory)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="outgoing">{t.dashboard.outgoing}</option>
              <option value="internal">{t.dashboard.internal}</option>
              <option value="incoming">{t.dashboard.incoming}</option>
            </select>
            <textarea
              rows={3}
              value={tplBodyLo}
              onChange={(e) => setTplBodyLo(e.target.value)}
              placeholder="Lao body with {{doc_no}}, {{date}}, {{recipient_org}}, {{signer}}"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
            />
            <textarea
              rows={3}
              value={tplBodyEn}
              onChange={(e) => setTplBodyEn(e.target.value)}
              placeholder="English body with {{doc_no}}, {{date}}, {{recipient_org}}, {{signer}}"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
            >
              {t.edoc.addTemplateBtn}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {t.edoc.templatesTab} ({formatNumber(letterTemplates.length)})
            </h2>
            <div className="space-y-3">
              {letterTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{tpl.name[language]}</p>
                      <p className="text-[11px] uppercase font-semibold text-[#1E4FD8]">
                        {tpl.category} · {tpl.docType}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteLetterTemplate(tpl.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 whitespace-pre-line line-clamp-3">
                    {tpl.bodyTemplate[language]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 6: SECRET ACCESS REQUESTS QUEUE */}
      {tab === 'access' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {t.edoc.accessRequestsTab} ({formatNumber(accessRequests.length)})
          </h2>
          {accessRequests.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">{t.common.noData}</p>
          ) : (
            <div className="space-y-3">
              {accessRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-slate-900">
                      {req.userName} →{' '}
                      <button
                        type="button"
                        onClick={() => openDocument(req.docId)}
                        className="font-mono text-[#1E4FD8] hover:underline"
                      >
                        {req.docNumber}
                      </button>
                    </p>
                    <p className="text-slate-600">{req.reason}</p>
                    <p className="text-[11px] font-mono text-slate-400">
                      {req.requestedAt} · {req.status.toUpperCase()}
                    </p>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => resolveAccessRequest(req.id, true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#22A06B] text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.detail.approve}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveAccessRequest(req.id, false)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.detail.reject}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 7: RECYCLE BIN (30 DAYS) */}
      {tab === 'recycle' && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {t.edoc.recycleBinTab} ({formatNumber(deletedDocs.length)})
          </h2>
          {deletedDocs.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">{t.edoc.noRecycleBinItems}</p>
          ) : (
            <div className="space-y-2.5">
              {deletedDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-[#1E4FD8]">{doc.docNumber}</p>
                    <p className="font-semibold text-slate-900 mt-0.5">{getDocTitle(doc)}</p>
                    <p className="text-[11px] text-slate-500">
                      {doc.deletedAt || '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => restoreDeletedDocument(doc.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#22A06B] text-white font-semibold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.edoc.restoreDocBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => purgeDeletedDocument(doc.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.edoc.purgeDocBtn}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 8: SETTINGS, AUTO-NUMBERING & RESET DEMO DATA */}
      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5"
          >
            <h2 className="text-base font-bold text-slate-900">{t.admin.settingsTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.orgNameLoLabel}
                </label>
                <input
                  type="text"
                  value={orgNameLo}
                  onChange={(e) => setOrgNameLo(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.orgNameEnLabel}
                </label>
                <input
                  type="text"
                  value={orgNameEn}
                  onChange={(e) => setOrgNameEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.docPrefixLabel}
                </label>
                <input
                  type="text"
                  value={prefix}
                  onChange={(e) => setPrefix(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.admin.sessionTimeoutLabel}
                </label>
                <input
                  type="number"
                  min={5}
                  max={240}
                  value={timeoutMin}
                  onChange={(e) => setTimeoutMin(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-xs font-mono rounded-xl border border-slate-200"
                />
              </div>
            </div>

            {/* Auto-Numbering Per Category */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-bold text-slate-900">{t.edoc.numberingConfigTitle}</h3>
              <div className="space-y-2.5">
                {(['incoming', 'outgoing', 'internal'] as DocCategory[]).map((cat) => {
                  const cfg = numConfig[cat];
                  return (
                    <div
                      key={cat}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 items-center text-xs"
                    >
                      <span className="font-bold capitalize text-slate-800">{cat}</span>
                      <div>
                        <label className="text-[10px] text-slate-500 block">{t.edoc.prefixLabel}</label>
                        <input
                          type="text"
                          value={cfg.prefix}
                          onChange={(e) =>
                            setNumConfig((prev) => ({
                              ...prev,
                              [cat]: { ...prev[cat], prefix: e.target.value },
                            }))
                          }
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block">{t.edoc.paddingLabel}</label>
                        <input
                          type="number"
                          min={3}
                          max={6}
                          value={cfg.padding}
                          onChange={(e) =>
                            setNumConfig((prev) => ({
                              ...prev,
                              [cat]: { ...prev[cat], padding: Number(e.target.value) || 4 },
                            }))
                          }
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 block">Next Seq</label>
                        <input
                          type="number"
                          min={1}
                          value={cfg.nextSeq}
                          onChange={(e) =>
                            setNumConfig((prev) => ({
                              ...prev,
                              [cat]: { ...prev[cat], nextSeq: Math.max(1, Number(e.target.value) || 1) },
                            }))
                          }
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono"
                        />
                      </div>
                      <label className="flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer pt-3">
                        <input
                          type="checkbox"
                          checked={cfg.resetYearly}
                          onChange={(e) =>
                            setNumConfig((prev) => ({
                              ...prev,
                              [cat]: { ...prev[cat], resetYearly: e.target.checked },
                            }))
                          }
                          className="rounded border-slate-300 text-[#1E4FD8]"
                        />
                        <span>{t.edoc.yearlyResetLabel}</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={req2FA}
                onChange={(e) => setReq2FA(e.target.checked)}
                className="rounded border-slate-300 text-[#1E4FD8]"
              />
              <span>{t.admin.require2FALabel}</span>
            </label>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold"
              >
                {t.common.save}
              </button>
              <button
                type="button"
                onClick={() => setShow2FAModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ShieldCheck className="w-4 h-4 text-[#22A06B]" />
                <span>{t.admin.configure2FA}</span>
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.edoc.resetDemoDataBtn}</span>
              </button>
            </div>
          </form>

          {/* Reference Production Architecture Card */}
          <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <Server className="w-5 h-5 text-[#1E4FD8]" />
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.admin.blueprintTitle}</h2>
                <p className="text-xs text-slate-500">{t.admin.blueprintSub}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="font-bold text-[#1E4FD8]">{t.admin.bpLayer1Title}</p>
                <p className="text-slate-600 mt-0.5">{t.admin.bpLayer1Desc}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="font-bold text-[#6D5BD0]">{t.admin.bpLayer2Title}</p>
                <p className="text-slate-600 mt-0.5">{t.admin.bpLayer2Desc}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="font-bold text-[#22A06B]">{t.admin.bpLayer3Title}</p>
                <p className="text-slate-600 mt-0.5">{t.admin.bpLayer3Desc}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 9: AUDIT LOG */}
      {tab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <AuditTrail logs={auditLogs} />
        </div>
      )}
    </div>
  );
};
