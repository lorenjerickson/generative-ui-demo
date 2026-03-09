import { createFileRoute } from '@tanstack/react-router';
import { useState, useRef, useEffect, useCallback } from 'react';
import { generateNextQuestion } from '../server/ai';
import { Button } from '@repo/core';
import { personas, getPersonaById } from '../personas';

export const Route = createFileRoute('/')({
    component: Index,
});

interface QAEntry {
    question: string;
    context?: string;
    options: string[];
    answer: string;
}

interface CurrentQuestion {
    question: string;
    context?: string;
    options: string[];
    allowFreeform: boolean;
    allowMultiple: boolean;
    links?: { label: string; url: string }[];
    isFinalSummary?: boolean;
    finalSummary?: string;
}

function Index() {
    const [personaId, setPersonaId] = useState('vacation');
    const [completedQA, setCompletedQA] = useState<QAEntry[]>([]);
    const [currentQuestion, setCurrentQuestion] = useState<CurrentQuestion | null>(null);
    const [freeformInput, setFreeformInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const [showSomethingElse, setShowSomethingElse] = useState(false);
    const [initialPromptDone, setInitialPromptDone] = useState(false);
    const [initialInput, setInitialInput] = useState('');
    const [narrativeSummary, setNarrativeSummary] = useState<string | null>(null);
    const questionRef = useRef<HTMLDivElement>(null);

    const persona = getPersonaById(personaId);
    const conversationStarted = completedQA.length > 0 || initialPromptDone;

    const fetchNextQuestion = useCallback(async (answers: { question: string; answer: string }[], pid: string) => {
        setIsLoading(true);
        setSelectedOptions([]);
        setFreeformInput('');
        setShowSomethingElse(false);
        try {
            const res = await generateNextQuestion({ data: { personaId: pid, answers } });
            setCurrentQuestion(res);
            if (res.summary) setNarrativeSummary(res.summary);
        } catch (e: any) {
            setCurrentQuestion({
                question: "Something went wrong. Want to try again?",
                context: e.message,
                options: ["Try again"],
                allowFreeform: false,
                allowMultiple: false,
            });
        } finally {
            setIsLoading(false);
        }
    }, []);

    const handleInitialSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!initialInput.trim() || isLoading) return;

        const entry: QAEntry = {
            question: persona.initialPrompt,
            options: [],
            answer: initialInput,
        };
        setCompletedQA([entry]);
        setInitialPromptDone(true);
        await fetchNextQuestion([{ question: entry.question, answer: entry.answer }], personaId);
    };

    // Scroll to current question after it changes
    useEffect(() => {
        if (currentQuestion && questionRef.current) {
            questionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [currentQuestion]);

    const handleAnswer = async (answer: string) => {
        if (!answer.trim() || isLoading || !currentQuestion) return;

        const newEntry: QAEntry = {
            question: currentQuestion.question,
            context: currentQuestion.context,
            options: currentQuestion.options,
            answer,
        };

        const updatedQA = [...completedQA, newEntry];
        setCompletedQA(updatedQA);
        setCurrentQuestion(null);

        const answerHistory = updatedQA.map(qa => ({ question: qa.question, answer: qa.answer }));
        await fetchNextQuestion(answerHistory, personaId);
    };

    const buildAnswer = () => {
        const parts: string[] = [];
        if (selectedOptions.length > 0) {
            parts.push(...selectedOptions);
        }
        if (showSomethingElse && freeformInput.trim()) {
            parts.push(freeformInput.trim());
        }
        return parts.join(', ');
    };

    const handleStartOver = () => {
        setCompletedQA([]);
        setCurrentQuestion(null);
        setInitialPromptDone(false);
        setInitialInput('');
        setNarrativeSummary(null);
        setPersonaId('vacation');
        setSelectedOptions([]);
        setFreeformInput('');
        setShowSomethingElse(false);
    };

    // Parse **highlighted** markers into styled <mark> elements
    const renderHighlightedText = (text: string) => {
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                const inner = part.slice(2, -2);
                return (
                    <mark key={i} className="bg-brand-100 text-brand-800 font-medium px-1 rounded-sm">
                        {inner}
                    </mark>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    return (
        <div className="flex h-screen w-full flex-col md:flex-row bg-white">
            {/* Main Q&A Area */}
            <div className="flex flex-1 flex-col p-6 max-w-3xl mx-auto w-full md:border-r border-brand-100 h-full">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-brand-900 tracking-tight">
                        {persona.name} {persona.icon}
                    </h1>
                    <p className="text-brand-700 text-sm mt-1">Answer a few questions and we'll build your perfect plan.</p>
                </div>

                <div className="flex-1 overflow-y-auto min-h-0 pr-2">
                    {/* Persona Selector */}
                    {!conversationStarted && (
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {personas.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setPersonaId(p.id)}
                                    className={`text-left p-4 rounded-xl border-2 transition-all ${personaId === p.id
                                        ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/20'
                                        : 'border-brand-200 bg-white hover:border-brand-400 hover:bg-brand-50/30'
                                        }`}
                                >
                                    <div className="text-2xl mb-2">{p.icon}</div>
                                    <div className="text-sm font-semibold text-brand-900">{p.name}</div>
                                    <div className="text-xs text-brand-600 mt-0.5">{p.description}</div>
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Initial Free-Text Prompt */}
                    {!initialPromptDone && (
                        <div ref={questionRef} className="bg-brand-50/30 rounded-2xl border border-brand-200 p-6 shadow-sm">
                            <h2 className="text-xl font-semibold text-brand-900 mb-2">
                                {persona.initialPrompt}
                            </h2>
                            <p className="text-sm text-brand-700 mb-5 leading-relaxed">
                                Describe what you have in mind — the more detail, the better we can guide you.
                            </p>
                            <form onSubmit={handleInitialSubmit}>
                                <textarea
                                    value={initialInput}
                                    onChange={(e) => setInitialInput(e.target.value)}
                                    placeholder={persona.initialHint}
                                    rows={3}
                                    disabled={isLoading}
                                    className="w-full rounded-xl border border-brand-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white text-brand-900 placeholder:text-brand-400 resize-none mb-4"
                                />
                                <Button
                                    type="submit"
                                    disabled={!initialInput.trim() || isLoading}
                                    className="w-full"
                                    size="lg"
                                >
                                    {isLoading ? 'Getting started...' : 'Get Started'}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </Button>
                            </form>
                        </div>
                    )}

                    {/* Completed Q&A History */}
                    {completedQA.length > 0 && (
                        <div className="space-y-3 mb-8">
                            {completedQA.map((qa, i) => (
                                <div key={i} className="flex items-start gap-3 group">
                                    <div className="w-7 h-7 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                                        {i + 1}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-brand-600 leading-tight">{qa.question}</p>
                                        <p className="text-sm font-medium text-brand-800 mt-0.5">{qa.answer}</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600 shrink-0 mt-1">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Current Question or Final Summary Card */}
                    <div ref={questionRef}>
                        {isLoading && (
                            <div className="bg-brand-50/50 rounded-2xl border border-brand-200 p-8 text-center">
                                <div className="inline-flex items-center gap-2 text-brand-600">
                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span className="text-sm">Preparing your next question...</span>
                                </div>
                            </div>
                        )}

                        {!isLoading && currentQuestion && currentQuestion.isFinalSummary && (
                            <div className="bg-brand-50/30 rounded-2xl border border-brand-200 p-8 shadow-sm">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                    </div>
                                    <h2 className="text-2xl font-bold text-brand-900">Your Final Plan</h2>
                                </div>

                                <div className="prose prose-brand max-w-none mb-8">
                                    <p className="text-brand-800 leading-relaxed whitespace-pre-wrap">
                                        {currentQuestion.finalSummary ? renderHighlightedText(currentQuestion.finalSummary) : "Here is your final plan."}
                                    </p>
                                </div>

                                {/* Reference Links */}
                                {currentQuestion.links && currentQuestion.links.length > 0 && (
                                    <div className="mb-8 p-5 bg-white rounded-xl border border-brand-200 shadow-sm">
                                        <h3 className="text-sm font-semibold text-brand-900 mb-3 flex items-center gap-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-500">
                                                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                            </svg>
                                            Helpful Resources
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {currentQuestion.links.map((link, i) => (
                                                <a
                                                    key={i}
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg border border-brand-200 transition-colors"
                                                >
                                                    {link.label}
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
                                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                                        <polyline points="15 3 21 3 21 9" />
                                                        <line x1="10" y1="14" x2="21" y2="3" />
                                                    </svg>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <Button onClick={handleStartOver} className="w-full" size="lg" variant="outline">
                                    Plan Another {persona.name}
                                </Button>
                            </div>
                        )}

                        {!isLoading && currentQuestion && !currentQuestion.isFinalSummary && (
                            <div className="bg-brand-50/30 rounded-2xl border border-brand-200 p-6 shadow-sm">
                                {/* Question number */}
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-xs font-medium text-brand-600 uppercase tracking-wider">
                                        Question {completedQA.length + 1}
                                    </span>
                                    {currentQuestion.allowMultiple && (
                                        <span className="text-xs text-brand-500 ml-auto">Select all that apply</span>
                                    )}
                                </div>

                                {/* Question text */}
                                <h2 className="text-xl font-semibold text-brand-900 mb-2">
                                    {currentQuestion.question}
                                </h2>

                                {/* Context */}
                                {currentQuestion.context && (
                                    <p className="text-sm text-brand-700 mb-3 leading-relaxed">
                                        {currentQuestion.context}
                                    </p>
                                )}

                                {/* Reference Links */}
                                {currentQuestion.links && currentQuestion.links.length > 0 && (
                                    <div className="flex flex-wrap gap-3 mb-5">
                                        {currentQuestion.links.map((link, i) => (
                                            <a
                                                key={i}
                                                href={link.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-800 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-full border border-brand-200 transition-colors"
                                            >
                                                {link.label}
                                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                                    <polyline points="15 3 21 3 21 9" />
                                                    <line x1="10" y1="14" x2="21" y2="3" />
                                                </svg>
                                            </a>
                                        ))}
                                    </div>
                                )}

                                {/* Selectable Options */}
                                <div className="space-y-2 mb-5">
                                    {currentQuestion.options.map((option, i) => {
                                        const isSelected = selectedOptions.includes(option);
                                        return (
                                            <button
                                                key={i}
                                                onClick={() => {
                                                    if (currentQuestion.allowMultiple) {
                                                        setSelectedOptions(prev =>
                                                            prev.includes(option)
                                                                ? prev.filter(o => o !== option)
                                                                : [...prev, option]
                                                        );
                                                    } else {
                                                        setSelectedOptions([option]);
                                                        setShowSomethingElse(false);
                                                    }
                                                    setFreeformInput('');
                                                    if (!currentQuestion.allowMultiple) setShowSomethingElse(false);
                                                }}
                                                onDoubleClick={() => !currentQuestion.allowMultiple && handleAnswer(option)}
                                                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${isSelected
                                                    ? 'border-brand-500 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20'
                                                    : 'border-brand-200 bg-white text-brand-800 hover:border-brand-400 hover:bg-brand-50/50'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {currentQuestion.allowMultiple ? (
                                                        <div className={`w-4 h-4 rounded-sm border-2 shrink-0 transition-all flex items-center justify-center ${isSelected
                                                            ? 'border-brand-500 bg-brand-500'
                                                            : 'border-brand-400'
                                                            }`}>
                                                            {isSelected && (
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                                    <polyline points="20 6 9 17 4 12" />
                                                                </svg>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className={`w-4 h-4 rounded-full border-2 shrink-0 transition-all ${isSelected
                                                            ? 'border-brand-500 bg-brand-500'
                                                            : 'border-brand-400'
                                                            }`}>
                                                            {isSelected && (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                    {option}
                                                </div>
                                            </button>
                                        );
                                    })}

                                    {/* Something else option — non-exclusive in multi-select */}
                                    <button
                                        onClick={() => {
                                            if (currentQuestion.allowMultiple) {
                                                setShowSomethingElse(!showSomethingElse);
                                                if (showSomethingElse) setFreeformInput('');
                                            } else {
                                                setShowSomethingElse(true);
                                                setSelectedOptions([]);
                                            }
                                        }}
                                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${showSomethingElse
                                            ? 'border-brand-500 bg-brand-50 text-brand-900 ring-2 ring-brand-500/20'
                                            : 'border-brand-200 bg-white text-brand-800 hover:border-brand-400 hover:bg-brand-50/50'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {currentQuestion.allowMultiple ? (
                                                <div className={`w-4 h-4 rounded-sm border-2 shrink-0 transition-all flex items-center justify-center ${showSomethingElse
                                                    ? 'border-brand-500 bg-brand-500'
                                                    : 'border-brand-400'
                                                    }`}>
                                                    {showSomethingElse && (
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className={`w-4 h-4 rounded-full border-2 shrink-0 transition-all ${showSomethingElse
                                                    ? 'border-brand-500 bg-brand-500'
                                                    : 'border-brand-400'
                                                    }`}>
                                                    {showSomethingElse && (
                                                        <div className="w-full h-full flex items-center justify-center">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            Something else
                                        </div>
                                    </button>

                                    {/* Inline free-form input when "Something else" is selected */}
                                    {showSomethingElse && (
                                        <div className="ml-7 mt-1">
                                            <input
                                                type="text"
                                                value={freeformInput}
                                                onChange={(e) => setFreeformInput(e.target.value)}
                                                placeholder="Type your answer..."
                                                autoFocus
                                                className="w-full rounded-xl border border-brand-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent bg-white text-brand-900 placeholder:text-brand-400"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Continue button */}
                                <Button
                                    onClick={() => {
                                        const answer = buildAnswer();
                                        if (answer) handleAnswer(answer);
                                    }}
                                    disabled={!buildAnswer().trim()}
                                    className="w-full"
                                    size="lg"
                                >
                                    Continue
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Planning Summary Sidebar */}
            <div className="hidden md:flex w-80 bg-brand-50/50 flex-col p-6 h-full border-l border-brand-200 overflow-y-auto">
                <h2 className="text-lg font-semibold text-brand-900 mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-500">
                        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                        <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                    </svg>
                    {persona.sidebarTitle}
                </h2>

                {!narrativeSummary ? (
                    <p className="text-sm text-brand-600 italic">{persona.sidebarPlaceholder}</p>
                ) : (
                    <div className="bg-white rounded-xl border border-brand-200 p-4 shadow-sm">
                        <p className="text-sm text-brand-800 leading-relaxed">
                            {renderHighlightedText(narrativeSummary)}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
