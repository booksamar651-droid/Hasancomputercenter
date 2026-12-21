import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  FileDown,
  Lock,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { RegisteredUserAccount } from '../types/site';
import { formatAccountDate } from '../utils/userAuth';
import { useLanguage } from '../i18n/LanguageContext';
import { interpolate } from '../i18n/translations';

interface OwnerUsersTabProps {
  users: RegisteredUserAccount[];
  isOwner: boolean;
  onToggleCalendarAccess: (userId: string, nextValue: boolean) => void;
  onTogglePaidDesignsAccess: (userId: string, nextValue: boolean) => void;
  onDeleteUser: (userId: string) => void;
  onToast: (msg: string) => void;
}

export const OwnerUsersTab: React.FC<OwnerUsersTabProps> = ({
  users,
  isOwner,
  onToggleCalendarAccess,
  onTogglePaidDesignsAccess,
  onDeleteUser,
  onToast,
}) => {
  const { t, lang } = useLanguage();
  const ua = t.userAuth;
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.contact.toLowerCase().includes(q) ||
        u.normalizedContact.toLowerCase().includes(q)
    );
  }, [users, search]);

  const handleToggleCalendar = (user: RegisteredUserAccount) => {
    if (!isOwner) {
      onToast(t.ownerExtra.toastOwnerOnlyBlocked);
      return;
    }
    const nextVal = !user.calendarAccess;
    onToggleCalendarAccess(user.id, nextVal);
    onToast(
      interpolate(ua.ownerCalendarToggleToast, {
        name: user.fullName,
        status: nextVal ? ua.statusApproved : ua.statusLocked,
      })
    );
  };

  const handleToggleDesigns = (user: RegisteredUserAccount) => {
    if (!isOwner) {
      onToast(t.ownerExtra.toastOwnerOnlyBlocked);
      return;
    }
    const nextVal = !user.paidDesignsAccess;
    onTogglePaidDesignsAccess(user.id, nextVal);
    onToast(
      interpolate(ua.ownerDesignsToggleToast, {
        name: user.fullName,
        status: nextVal ? ua.statusApproved : ua.statusLocked,
      })
    );
  };

  const handleDelete = (user: RegisteredUserAccount) => {
    if (!isOwner) {
      onToast(t.ownerExtra.toastOwnerOnlyBlocked);
      return;
    }
    onDeleteUser(user.id);
    setConfirmDeleteId(null);
    onToast(interpolate(ua.ownerUserDeletedToast, { name: user.fullName }));
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {ua.ownerUsersTitle} ({users.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {ua.ownerUsersDesc}
              </p>
            </div>
          </div>

          {!isOwner && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[11px] font-semibold">
              <Lock className="w-3 h-3" />
              <span>Owner Only</span>
            </span>
          )}
        </div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ua.ownerUsersSearchPh}
            className="w-full h-10 ps-9 pe-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>

        {/* Users Table */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            {users.length === 0 ? ua.ownerUsersEmpty : ua.ownerUsersEmptyMatch}
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 text-start font-semibold">
                    {ua.ownerColUser}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold whitespace-nowrap">
                    {ua.ownerColJoined}
                  </th>
                  <th className="py-3 px-4 text-center font-semibold whitespace-nowrap">
                    {ua.ownerColCalendar}
                  </th>
                  <th className="py-3 px-4 text-center font-semibold whitespace-nowrap">
                    {ua.ownerColDesigns}
                  </th>
                  <th className="py-3 px-4 text-end font-semibold whitespace-nowrap">
                    {ua.ownerColAction}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        {user.fullName}
                      </div>
                      <div
                        dir="ltr"
                        className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400 mt-0.5"
                      >
                        {user.contact}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatAccountDate(user.createdAt, lang)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={user.calendarAccess}
                        disabled={!isOwner}
                        onClick={() => handleToggleCalendar(user)}
                        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                          user.calendarAccess
                            ? 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800'
                            : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <CalendarDays className="w-3.5 h-3.5" />
                        <span>
                          {user.calendarAccess
                            ? t.ownerExtra.statusOn
                            : t.ownerExtra.statusOff}
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={user.paidDesignsAccess}
                        disabled={!isOwner}
                        onClick={() => handleToggleDesigns(user)}
                        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                          user.paidDesignsAccess
                            ? 'bg-emerald-700 border-emerald-700 text-white hover:bg-emerald-800'
                            : 'bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>
                          {user.paidDesignsAccess
                            ? t.ownerExtra.statusOn
                            : t.ownerExtra.statusOff}
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-end whitespace-nowrap">
                      {confirmDeleteId === user.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(user)}
                            className="h-8 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                          >
                            {t.common.delete}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!isOwner}
                          onClick={() => setConfirmDeleteId(user.id)}
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/35 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{ua.ownerDeleteUserBtn}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {ua.ownerUsersLocalNote}
        </p>
      </div>
    </div>
  );
};
