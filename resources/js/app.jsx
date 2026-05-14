import './bootstrap';
import annyLogo from '../images/anny-masked.svg?url';
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send, MessageCircle, User, Filter, Moon, Sun, Monitor,
    ShieldCheck, X, ChevronDown, Sparkles, Eye, EyeOff,
    Clock, Search, Check
} from 'lucide-react';
import clsx from 'clsx';
import axios from 'axios';

/* ───────────────── helpers ───────────────── */
function timeAgo(dateStr) {
    const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

const adjectives = ['Sneaky', 'Caffeinated', 'Grumpy', 'Happy', 'Sleepy', 'Hungry', 'Sassy', 'Cheeky', 'Jolly', 'Clumsy', 'Spicy', 'Nerdy', 'Witty', 'Funky', 'Zesty', 'Dizzy', 'Groovy', 'Silly', 'Brave', 'Curious', 'Awkward', 'Chilly', 'Crispy', 'Dainty', 'Fluffy', 'Gentle', 'Hollow', 'Itchy', 'Juicy', 'Krazy', 'Lazy', 'Mighty', 'Nutty', 'Peppy', 'Quirky', 'Raspy', 'Sturdy', 'Tender', 'Wobbly', 'Zealous'];
const nouns = ['Ninja', 'Panda', 'Unicorn', 'Penguin', 'Koala', 'Robot', 'Pirate', 'Wizard', 'T-Rex', 'Alien', 'Dragon', 'Cactus', 'Potato', 'Toaster', 'Muffin', 'Goblin', 'Yeti', 'Sloth', 'Monkey', 'Pickle', 'Badger', 'Dolphin', 'Eagle', 'Falcon', 'Gecko', 'Hippo', 'Iguana', 'Jaguar', 'Kangaroo', 'Llama', 'Moose', 'Newt', 'Ostrich', 'Panther', 'Quail', 'Rhino', 'Squid', 'Turtle', 'Walrus', 'Zebra'];

function generateFunnyName(seedStr) {
    const seed = String(seedStr);
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    hash = Math.abs(hash);
    const adj = adjectives[hash % adjectives.length];
    const noun = nouns[(hash * 7) % nouns.length];
    return `${adj} ${noun}`;
}

const pastelColors = [
    'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
    'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
    'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
    'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
];

function tagColor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return pastelColors[Math.abs(hash) % pastelColors.length];
}

/* ───────────────── SearchableSelect (Select2-style) ───────────────── */
function SearchableSelect({ options, value, onChange, placeholder, icon: Icon }) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [dropUp, setDropUp] = useState(false);
    const ref = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    useLayoutEffect(() => {
        if (!open) return;
        // Avoid scroll-into-view shifting the whole page when the menu is in a bottom bar.
        inputRef.current?.focus({ preventScroll: true });
    }, [open]);

    const filtered = useMemo(() => {
        const sorted = [...options].sort((a, b) => a.localeCompare(b));
        if (!search.trim()) return sorted;
        return sorted.filter(o => o.toLowerCase().includes(search.toLowerCase()));
    }, [options, search]);

    const selectedLabel = value || placeholder;

    return (
        <div ref={ref} className="relative flex-1">
            <button
                type="button"
                onClick={() => {
                    if (open) {
                        setSearch('');
                        setOpen(false);
                        return;
                    }
                    if (ref.current) {
                        const rect = ref.current.getBoundingClientRect();
                        const spaceBelow = window.innerHeight - rect.bottom;
                        const dropdownHeight = 280;
                        setDropUp(spaceBelow < dropdownHeight && rect.top > dropdownHeight);
                    }
                    setSearch('');
                    setOpen(true);
                }}
                className={clsx(
                    'input-field pl-10 pr-10 py-3 text-sm cursor-pointer text-left w-full flex items-center',
                    !value && 'text-slate-400 dark:text-slate-500'
                )}
            >
                {Icon && <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />}
                <span className="truncate">{selectedLabel}</span>
                <ChevronDown size={16} className={clsx(
                    'absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-transform',
                    open && 'rotate-180'
                )} />
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: dropUp ? 8 : -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: dropUp ? 8 : -8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                        className={clsx(
                            "absolute z-50 w-full rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden",
                            dropUp ? "bottom-full mb-2" : "top-full mt-2"
                        )}
                    >
                        {/* Search input */}
                        <div className="p-2 border-b border-slate-100 dark:border-slate-700">
                            <div className="relative">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search..."
                                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-accent-500/50"
                                />
                            </div>
                        </div>
                        {/* Options */}
                        <div className="max-h-48 overflow-y-auto overscroll-contain scrollbar-sleek">
                            <button
                                type="button"
                                onClick={() => { onChange(''); setOpen(false); }}
                                className={clsx(
                                    'w-full px-4 py-2.5 text-sm text-left flex items-center gap-2 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors',
                                    !value && 'text-accent-600 dark:text-accent-400 font-medium'
                                )}
                            >
                                {!value && <Check size={14} />}
                                <span className={clsx(!value ? '' : 'pl-5 text-slate-400')}>{placeholder}</span>
                            </button>
                            {filtered.length === 0 ? (
                                <div className="px-4 py-6 text-center text-sm text-slate-400">No results found</div>
                            ) : (
                                filtered.map(opt => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => { onChange(opt); setOpen(false); }}
                                        className={clsx(
                                            'w-full px-4 py-2.5 text-sm text-left flex items-center gap-2 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors',
                                            value === opt && 'text-accent-600 dark:text-accent-400 font-medium bg-accent-50/50 dark:bg-accent-900/10'
                                        )}
                                    >
                                        {value === opt && <Check size={14} />}
                                        <span className={value === opt ? '' : 'pl-5'}>{opt}</span>
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/* ───────────────── Mention Suggestions ───────────────── */
function MentionSuggestions({ open, options, query, onSelect }) {
    const filtered = useMemo(() => {
        const sorted = [...options].sort((a, b) => a.localeCompare(b));
        if (!query.trim()) return sorted.slice(0, 6);
        return sorted.filter(o => o.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
    }, [options, query]);

    if (!open) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 right-0 bottom-full mb-2 z-40 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        >
            <div className="max-h-52 overflow-y-auto overscroll-contain py-1 scrollbar-sleek">
                {filtered.length === 0 ? (
                    <div className="px-4 py-4 text-center text-sm text-slate-400">No people found</div>
                ) : (
                    filtered.map(name => (
                        <button
                            key={name}
                            type="button"
                            onMouseDown={(e) => {
                                e.preventDefault();
                                onSelect(name);
                            }}
                            className="w-full px-4 py-2.5 text-sm text-left flex items-center gap-3 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors"
                        >
                            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-400 to-cyan-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                {name.charAt(0).toUpperCase()}
                            </span>
                            <span className="min-w-0">
                                <span className="block font-medium text-slate-700 dark:text-slate-200 truncate">{name}</span>
                                <span className="block text-xs text-slate-400 truncate">@{name}</span>
                            </span>
                        </button>
                    ))
                )}
            </div>
        </motion.div>
    );
}

/* ───────────────── Toast ───────────────── */
function Toast({ show, onClose }) {
    useEffect(() => { if (show) { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); } }, [show]);
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0, y: -40, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -40, scale: 0.9 }}
                    className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-gradient-to-r from-accent-500 to-teal-500 text-white font-semibold shadow-2xl shadow-accent-500/40 flex items-center gap-2"
                >
                    <Sparkles size={18} /> Boom! Feedback sent anonymously 🎉
                </motion.div>
            )}
        </AnimatePresence>
    );
}

/* ───────────────── Privacy Modal ───────────────── */
function PrivacyModal({ open, onClose }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="relative w-full max-w-lg glass-card p-8 z-10"
            >
                <button onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    <X size={20} />
                </button>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                        <ShieldCheck size={24} className="text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Your Privacy Matters</h2>
                        <p className="text-sm text-slate-500">Complete transparency about your data</p>
                    </div>
                </div>
                <div className="space-y-4 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
                        <p className="font-semibold text-emerald-700 dark:text-emerald-400 mb-2">We do NOT collect or store:</p>
                        <ul className="space-y-1.5 ml-1">
                            {['Your IP address', 'Browser fingerprint', 'Location data', 'Device information', 'Cookies or tracking tokens'].map(item => (
                                <li key={item} className="flex items-center gap-2">
                                    <EyeOff size={14} className="text-emerald-500 shrink-0" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        <p className="font-semibold text-slate-700 dark:text-slate-300 mb-2">We only store:</p>
                        <ul className="space-y-1.5 ml-1">
                            {['Your feedback text', 'Tagged employee name (if selected)', 'Timestamp of submission'].map(item => (
                                <li key={item} className="flex items-center gap-2">
                                    <Eye size={14} className="text-accent-500 shrink-0" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="text-xs text-slate-400 pt-2">
                        No authentication is required. There is absolutely no way to trace feedback back to you.
                    </p>
                </div>
                <button onClick={onClose}
                    className="w-full mt-6 btn-primary flex items-center justify-center gap-2">
                    <ShieldCheck size={18} /> I Understand
                </button>
            </motion.div>
        </div>
    );
}

/* ───────────────── Comment Card ───────────────── */
function CommentCard({ comment, index }) {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
            className="glass-card p-5 group hover:shadow-2xl hover:shadow-accent-500/10 transition-all duration-300"
        >
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent-400 to-cyan-600 flex items-center justify-center shadow-md shadow-accent-500/20">
                        <User size={16} className="text-white" />
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{generateFunnyName(comment.id || comment.created_at)}</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
                            <Clock size={10} /> {timeAgo(comment.created_at)}
                        </p>
                    </div>
                </div>
                {comment.tagged_employee && (
                    <span className={clsx(
                        'px-3 py-1 text-[11px] font-bold rounded-full uppercase tracking-wider shrink-0',
                        tagColor(comment.tagged_employee)
                    )}>
                        @{comment.tagged_employee}
                    </span>
                )}
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap text-[15px]">
                {comment.content}
            </p>
        </motion.div>
    );
}

/* ───────────────── Main App ───────────────── */
function App() {
    const [comments, setComments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [content, setContent] = useState('');
    const [taggedEmployee, setTaggedEmployee] = useState('');
    const [filterEmployee, setFilterEmployee] = useState('');
    const [themePreference, setThemePreference] = useState(() => {
        const saved = localStorage.getItem('anny-theme');
        if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
        return 'system';
    });
    const [systemDark, setSystemDark] = useState(() =>
        window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    const [themeMenuOpen, setThemeMenuOpen] = useState(false);
    const themeMenuRef = useRef(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [showPrivacy, setShowPrivacy] = useState(false);
    const textareaRef = useRef(null);
    const [mention, setMention] = useState({ open: false, query: '', start: -1, end: -1 });

    const sortedEmployees = useMemo(() => [...employees].sort((a, b) => a.localeCompare(b)), [employees]);

    const effectiveDark =
        themePreference === 'system' ? systemDark : themePreference === 'dark';

    useLayoutEffect(() => {
        document.documentElement.classList.toggle('dark', effectiveDark);
    }, [effectiveDark]);

    useEffect(() => {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => setSystemDark(mq.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    useEffect(() => {
        if (!themeMenuOpen) return;
        const close = (e) => {
            if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
                setThemeMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', close);
        return () => document.removeEventListener('mousedown', close);
    }, [themeMenuOpen]);

    useEffect(() => {
        fetchComments();
    }, []);

    useEffect(() => { fetchComments(); }, [filterEmployee]);

    const fetchComments = async () => {
        try {
            const params = filterEmployee ? { employee: filterEmployee } : {};
            const { data } = await axios.get('/api/comments', { params });
            setComments(data.comments);
            setEmployees(data.employees);
        } catch (e) { console.error('Failed to fetch:', e); }
    };

    const setThemeMode = (mode) => {
        setThemePreference(mode);
        localStorage.setItem('anny-theme', mode);
        setThemeMenuOpen(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await axios.post('/api/comments', {
                content: content.trim(),
                tagged_employee: taggedEmployee || null,
            });
            setContent('');
            setTaggedEmployee('');
            setShowToast(true);
            fetchComments();
        } catch (e) { console.error('Submit error:', e); }
        finally { setIsSubmitting(false); }
    };

    const updateMentionState = (nextValue, cursorPosition) => {
        const beforeCursor = nextValue.slice(0, cursorPosition);
        const match = beforeCursor.match(/(^|\s)@([\w .-]*)$/);
        if (!match) {
            setMention(prev => ({ ...prev, open: false }));
            return;
        }

        const atIndex = beforeCursor.lastIndexOf('@');
        setMention({
            open: true,
            query: match[2],
            start: atIndex,
            end: cursorPosition,
        });
    };

    const handleContentChange = (e) => {
        const nextValue = e.target.value.slice(0, maxChars);
        setContent(nextValue);
        updateMentionState(nextValue, Math.min(e.target.selectionStart, nextValue.length));
    };

    const handleContentKeyUp = (e) => {
        updateMentionState(content, e.target.selectionStart);
    };

    const selectMention = (name) => {
        const before = content.slice(0, mention.start);
        const after = content.slice(mention.end);
        const nextContent = `${before}@${name} ${after}`.slice(0, maxChars);
        const nextCursor = Math.min(before.length + name.length + 2, nextContent.length);

        setContent(nextContent);
        setTaggedEmployee(name);
        setMention(prev => ({ ...prev, open: false }));

        requestAnimationFrame(() => {
            if (!textareaRef.current) return;
            textareaRef.current.focus();
            textareaRef.current.setSelectionRange(nextCursor, nextCursor);
        });
    };

    const charCount = content.length;
    const maxChars = 2000;

    return (
        <div className="relative h-screen h-[100dvh] flex flex-col overflow-hidden">
            {/* Decorative orbs */}
            <div className="orb w-96 h-96 bg-cyan-400 -top-48 -left-48 animate-float" />
            <div className="orb w-80 h-80 bg-teal-400 top-1/3 -right-40 animate-float-delayed" />
            <div className="orb w-64 h-64 bg-sky-400 -bottom-32 left-1/4 animate-float" />

            {/* Header */}
            <header className="shrink-0 z-40 glass-card rounded-none border-x-0 border-t-0">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-400 to-cyan-600 flex items-center justify-center shadow-md shadow-accent-500/30 overflow-hidden">
                            <img src={annyLogo} alt="Anny" className="h-[22px] w-[22px] object-contain drop-shadow-sm" draggable={false} />
                        </div>
                        <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-accent-500 to-cyan-500 dark:from-accent-300 dark:to-cyan-400 bg-clip-text text-transparent">
                            Anny
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button onClick={() => setShowPrivacy(true)}
                            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 hover:text-accent-500"
                            title="Privacy Info">
                            <ShieldCheck size={18} />
                        </button>
                        <div className="relative" ref={themeMenuRef}>
                            <button
                                type="button"
                                onClick={() => setThemeMenuOpen((o) => !o)}
                                className="flex items-center gap-0.5 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title="Theme"
                                aria-expanded={themeMenuOpen}
                                aria-haspopup="menu"
                            >
                                {effectiveDark ? (
                                    <Sun size={18} className="text-amber-400" />
                                ) : (
                                    <Moon size={18} className="text-slate-500" />
                                )}
                                <ChevronDown
                                    size={14}
                                    className={clsx(
                                        'text-slate-400 transition-transform',
                                        themeMenuOpen && 'rotate-180'
                                    )}
                                />
                            </button>
                            {themeMenuOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 top-full mt-1 w-48 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl z-50 overflow-hidden"
                                >
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setThemeMode('system')}
                                        className={clsx(
                                            'w-full px-3 py-2.5 text-sm text-left flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/50',
                                            themePreference === 'system' && 'bg-accent-50/80 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300'
                                        )}
                                    >
                                        <Monitor size={16} className="shrink-0 opacity-80" />
                                        <span className="flex-1">Sync with system</span>
                                        {themePreference === 'system' && (
                                            <Check size={16} className="text-accent-600 dark:text-accent-400 shrink-0" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setThemeMode('light')}
                                        className={clsx(
                                            'w-full px-3 py-2.5 text-sm text-left flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/50',
                                            themePreference === 'light' && 'bg-accent-50/80 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300'
                                        )}
                                    >
                                        <Sun size={16} className="shrink-0 text-amber-500 opacity-90" />
                                        <span className="flex-1">Light</span>
                                        {themePreference === 'light' && (
                                            <Check size={16} className="text-accent-600 dark:text-accent-400 shrink-0" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => setThemeMode('dark')}
                                        className={clsx(
                                            'w-full px-3 py-2.5 text-sm text-left flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700/50',
                                            themePreference === 'dark' && 'bg-accent-50/80 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300'
                                        )}
                                    >
                                        <Moon size={16} className="shrink-0 text-slate-500 dark:text-slate-400" />
                                        <span className="flex-1">Dark</span>
                                        {themePreference === 'dark' && (
                                            <Check size={16} className="text-accent-600 dark:text-accent-400 shrink-0" />
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Fixed middle area; only the feedback list inside it scrolls */}
            <main className="flex-1 min-h-0 relative z-10 overflow-hidden">
                <div className="max-w-2xl mx-auto px-4 pt-6 pb-4 h-full flex flex-col min-h-0 gap-6">
                    {/* Hero */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center space-y-2"
                    >
                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                            Drop it like it's{' '}
                            <span className="bg-gradient-to-r from-accent-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
                                🔥 hot
                            </span>
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-md mx-auto">
                            Spill the tea anonymously ☕ — zero tracking, zero login, 100% unfiltered.
                        </p>
                    </motion.section>

                    <section className="min-h-0 flex-1 flex flex-col gap-3">
                        {/* Feed header + filter */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.15 }}
                            className="shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                        >
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Sparkles size={18} className="text-accent-500" />
                                Feedback Wall
                                <span className="text-sm font-normal text-slate-400">({comments.length})</span>
                            </h3>
                            <div className="w-full sm:w-56">
                                <SearchableSelect
                                    options={sortedEmployees}
                                    value={filterEmployee}
                                    onChange={setFilterEmployee}
                                    placeholder="All employees"
                                    icon={Filter}
                                />
                            </div>
                        </motion.div>

                        {/* Comments feed */}
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 pb-2 scrollbar-sleek">
                            <div className="space-y-4">
                                <AnimatePresence mode="popLayout">
                                    {comments.length === 0 ? (
                                        <motion.div
                                            key="empty"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="glass-card p-12 text-center"
                                        >
                                            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                                                <MessageCircle size={28} className="text-slate-300 dark:text-slate-600" />
                                            </div>
                                            <p className="text-slate-400 dark:text-slate-500 font-medium">
                                                {filterEmployee
                                                    ? `No feedback tagged to ${filterEmployee} yet.`
                                                    : 'No feedback yet — be the first to break the ice! 🧊'}
                                            </p>
                                        </motion.div>
                                    ) : (
                                        comments.map((comment, i) => (
                                            <CommentCard key={comment.id} comment={comment} index={i} />
                                        ))
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </section>
                </div>
            </main>

            {/* ─── Sticky Bottom Submission Form ─── */}
            <div className="shrink-0 z-30 glass-card rounded-none border-x-0 border-b-0 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] dark:shadow-[0_-8px_30px_rgba(0,0,0,0.3)]">
                <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-4 py-3 space-y-3">
                    <div className="relative">
                        <AnimatePresence>
                            <MentionSuggestions
                                open={mention.open}
                                options={sortedEmployees}
                                query={mention.query}
                                onSelect={selectMention}
                            />
                        </AnimatePresence>
                        <textarea
                            ref={textareaRef}
                            value={content}
                            onChange={handleContentChange}
                            onKeyUp={handleContentKeyUp}
                            onClick={handleContentKeyUp}
                            onBlur={() => setMention(prev => ({ ...prev, open: false }))}
                            rows={2}
                            placeholder="What's on your mind? Type @ to tag someone... 🤫"
                            className="input-field p-3 pr-16 resize-none text-[15px]"
                            required
                        />
                        <span className={clsx(
                            'absolute bottom-2 right-3 text-[10px] font-medium transition-colors',
                            charCount > maxChars * 0.9 ? 'text-red-500' : 'text-slate-400'
                        )}>
                            {charCount}/{maxChars}
                        </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 items-stretch">
                        <SearchableSelect
                            options={sortedEmployees}
                            value={taggedEmployee}
                            onChange={setTaggedEmployee}
                            placeholder="Tag someone (optional)"
                            icon={User}
                        />
                        <button
                            type="submit"
                            disabled={isSubmitting || !content.trim()}
                            className="btn-primary flex items-center justify-center gap-2 sm:w-auto w-full whitespace-nowrap"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Sending...
                                </span>
                            ) : (
                                <>Send it! <Send size={16} /></>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Privacy Modal */}
            <AnimatePresence>
                <PrivacyModal open={showPrivacy} onClose={() => setShowPrivacy(false)} />
            </AnimatePresence>

            {/* Toast */}
            <Toast show={showToast} onClose={() => setShowToast(false)} />
        </div>
    );
}

/* ───────────────── Mount ───────────────── */
const el = document.getElementById('app');
if (el) {
    createRoot(el).render(<App />);
}
