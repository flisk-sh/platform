// A person's projects, shared by all screens, the menu and search.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { FolderIcon, LanguageIcon, Squares2X2Icon, TrashIcon } from '@heroicons/react/24/outline';
import type { Live } from '../kit/config.ts';
import { go, useRoute } from '../kit/router.ts';
import { useSession, wordsOf } from '../kit/session.tsx';
import { addProject, deleteMyData, leavePractice, CHANGED, listProjects, practiceState, shipApps, resetPractice, startPractice, type PracticeState, type Project, type Target } from './api.ts';
import catalog from './data/catalog.json';
import { apps } from './app-screens.ts';
import { useSaid, withSaid } from './said.ts';
import { Watch } from './Watch.tsx';
import { count, countSignIn, setPractice as tellSteps } from './steps.ts';
import { choose, inLanguage, keepNames, otherLanguage, say } from './language.ts';

// The app the menu was about last, so it stays on the home page and on the other screens that are about no app.
const LAST = 'platform:last';
const lastShown = () => { try { return localStorage.getItem(LAST) ?? ''; } catch { return ''; } };
/** The one in the address, else the last one, else the first. */
function shownId(projects: Project[] | null, path: string) {
  const open = apps.read(path);
  return (projects?.find((p) => p.id === open?.id) ?? projects?.find((p) => p.id === lastShown()) ?? projects?.[0])?.id;
}

/** The dot of an app in the list to choose from, as Ship has it. */
function dotOf(app: { status: string | null; sleeping: boolean } | undefined) {
  if (!app) return undefined;
  if (app.status === 'failed') return { variant: 'error' as const, label: 'Failed' };
  if (app.sleeping) return { variant: 'neutral' as const, label: 'Asleep' };
  return app.status === 'live' ? { variant: 'success' as const, label: 'Online' } : undefined;
}

interface Shared {
  /** By repository, in small letters. Empty until Ship has answered. */
  dots: Readonly<Record<string, ReturnType<typeof dotOf>>>;
  /** null: not read yet. */
  projects: Project[] | null;
  error: string;
  load: () => Promise<void>;
  /** Saves a project and opens it. */
  add: (t: Target) => Promise<void>;
  askDelete: () => void;
  /** Practice: a session with data of its own. `active` is false when the person is not in it. null: not read yet. */
  practice: PracticeState | null;
  /** Starts, resets or leaves practice, then reads the projects again: they are the practice session's own. */
  practise: (what: 'start' | 'reset' | 'leave') => Promise<void>;
}
const Projects = createContext<Shared | null>(null);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const { who } = useSession();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState('');
  const [practice, setPractice] = useState<PracticeState | null>(null);
  const [isSure, setIsSure] = useState(false);
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    try { const all = await listProjects(); keepNames(all.map((p) => p.name)); setProjects(all); setError(''); } catch (e) { setProjects((old) => old ?? []); setError(wordsOf(e)); }
  }, []);
  useEffect(() => { if (who !== undefined) countSignIn(Boolean(who), sessionStorage); }, [who]);
  // The steps are counted only for what is real.
  useEffect(() => { tellSteps(who === null ? false : practice?.active); }, [who, practice]);
  // Practice first: it decides whose projects `load` reads.
  useEffect(() => { if (who) void practiceState().then(setPractice, () => setPractice({ active: false })).then(load); }, [who, load]);
  const practise = useCallback(async (what: 'start' | 'reset' | 'leave') => {
    setPractice(await { start: startPractice, reset: resetPractice, leave: leavePractice }[what]());
    await load();
  }, [load]);
  const add = useCallback(async (t: Target) => { const p = await addProject(t); count('saved'); await load(); go(`/p/${p.id}`); }, [load]);
  const askDelete = useCallback(() => { setProblem(''); setIsSure(true); }, []);
  const { path } = useRoute();
  const [dots, setDots] = useState<Shared['dots']>({});
  // Extra: without an answer the list has no dots. In practice nothing here is real.
  const isReal = Boolean(who) && practice?.active === false;
  const [asked, setAsked] = useState(0);
  useEffect(() => { const again = () => setAsked((n) => n + 1); addEventListener(CHANGED, again); return () => removeEventListener(CHANGED, again); }, []);
  useEffect(() => {
    if (!isReal) { setDots({}); return undefined; }
    let isStale = false;
    shipApps().then((all) => { if (!isStale) setDots(Object.fromEntries((all ?? []).map((a) => [a.repo.toLowerCase(), dotOf(a)]))); }, () => {});
    return () => { isStale = true; };
  }, [isReal, path, asked]);
  const open = apps.read(path);
  useEffect(() => { if (open?.id && projects?.some((p) => p.id === open.id)) try { localStorage.setItem(LAST, open.id); } catch { /* storage is turned off */ } }, [open?.id, projects]);
  // The Overview of an app asks for itself (Glance.tsx).
  const shown = projects?.find((p) => p.id === shownId(projects, path));
  const watched = isReal && shown && !(open?.id === shown.id && !open.part) ? shown : undefined;
  const value = useMemo(() => ({ dots, projects, error, load, add, askDelete, practice, practise }), [dots, projects, error, load, add, askDelete, practice, practise]);
  return (
    <Projects value={value}>
      {watched && <Watch key={watched.id} p={watched} login={who?.login} />}
      {children}
      <AlertDialog isOpen={isSure} onOpenChange={setIsSure} title="Delete your data here?" cancelLabel="Keep it" actionLabel="Delete all"
        description={problem || 'This removes all your projects from Flisk Platform and signs you out. It cannot be undone. Your apps on Ship, your keys, your computers and your connections stay.'}
        onAction={async () => { try { await deleteMyData(); location.assign('/'); } catch (e) { setProblem(wordsOf(e)); } }} />
    </Projects>
  );
}

export function useProjects() {
  const shared = useContext(Projects);
  if (!shared) throw new Error('useProjects needs ProjectsProvider around it.');
  return shared;
}

// A function, because the words of the language are there only when the portal opens.
const findServices = () => catalog.flatMap((g) => g.items.map((i) => ({ id: `${g.id}:${i.name}`, label: i.name, group: 'Services', to: i.url, icon: Squares2X2Icon, words: [i.text, say(i.text)], about: i.text })));

/** What the kit shows next to the fixed menu: the projects, the other language, everything search can find, and "Delete my data". */
export function useLive(): Live {
  const { projects, askDelete, dots } = useProjects();
  const { path, query } = useRoute();
  const said = useSaid();
  const to = inLanguage(otherLanguage.lang, path, query);
  const services = useMemo(findServices, []);
  // The address has another language now: the menu item was pressed. The page is opened again in it.
  const asked = query.get('lang');
  useEffect(() => { if (asked === otherLanguage.lang) { choose(otherLanguage.lang); location.reload(); } }, [asked]);
  return useMemo(() => {
    // One app is chosen, and the menu is about it. Choosing another one keeps the screen (docs/adr/0017).
    // On a screen about no app, the menu stays about the last one. The address still decides which row is lit.
    const id = shownId(projects, path);
    const open = apps.read(path);
    // A screen that asks which app (/keys) keeps asking: there the address says which screen a choice opens.
    const isAsking = apps.screens.some((s) => s.part && path === `/${s.part}`);
    const about = open || isAsking || id === undefined ? path : apps.path(id);
    const live = apps.live(projects?.map((p) => ({ ...p, about: p.site || p.repo, status: dots[p.repo.toLowerCase()] })) ?? null, about, { label: 'Your project', placeholder: 'Choose a project' });
    const known = !isAsking && (!open || projects?.some((p) => p.id === open.id)) ? id : undefined;
    return ({
    ...withSaid(live, known, known === undefined ? undefined : said[known]),
    scope: live.scope && { ...live.scope, all: { label: 'All projects', to: '/' } },
    settings: [{ label: otherLanguage.label, icon: LanguageIcon, onClick: () => go(to) }],
    find: [...(projects ?? []).map((p) => ({ id: p.id, label: p.name, group: 'Projects', to: `/p/${p.id}`, icon: FolderIcon, words: [p.site, p.repo] })), ...services],
    account: [{ label: 'Delete my data…', icon: TrashIcon, variant: 'destructive', onClick: askDelete }],
    }); }, [projects, path, askDelete, to, services, said, dots]);
}
