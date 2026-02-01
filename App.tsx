
import React, { useState, useEffect } from 'react';
import { Search, Globe, TrendingUp, Youtube, List, Info, ExternalLink, MapPin, Key, ShieldCheck, AlertCircle, Zap, LayoutGrid, Chrome, Target, BarChart3, Video, Sparkles, Copy, Check, MessageSquareText, MousePointerClick, Activity, FileText, ChevronRight, Hash, TrendingDown, ClipboardCheck, RefreshCw, Star, ArrowRight } from 'lucide-react';
import { COUNTRIES } from './constants';
import { analyzeKeywords, optimizeVideoContent } from './services/geminiService';
import { AnalysisState, KeywordResult, KeywordType, SearchPlatform, AppTab, OptimizationObjective } from './types';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  var aistudio: AIStudio;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('explorer');
  const [keyword, setKeyword] = useState('');
  const [videoContent, setVideoContent] = useState('');
  const [titleIdea, setTitleIdea] = useState('');
  const [selectedTitleIdx, setSelectedTitleIdx] = useState<number | null>(null);
  const [objective, setObjective] = useState<OptimizationObjective>('Auto');
  const [country, setCountry] = useState(COUNTRIES[0].name);
  const [platform, setPlatform] = useState<SearchPlatform>('Both');
  const [isKeySelected, setIsKeySelected] = useState<boolean | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const [state, setState] = useState<AnalysisState>({
    isAnalyzing: false,
    results: null,
    videoResults: null,
    sources: [],
    error: null,
  });

  useEffect(() => {
    const checkKey = async () => {
      if (typeof window.aistudio !== 'undefined') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsKeySelected(hasKey);
      } else {
        setIsKeySelected(true);
      }
    };
    checkKey();
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    
    try {
      if (activeTab === 'explorer') {
        if (!keyword.trim()) return;
        const { results, sources } = await analyzeKeywords(keyword, country, platform);
        setState(prev => ({ ...prev, isAnalyzing: false, results, sources, videoResults: null }));
      } else {
        if (!videoContent.trim()) return;
        const selectedCountry = COUNTRIES.find(c => c.name === country);
        const { results, sources } = await optimizeVideoContent(videoContent, country, selectedCountry?.language || 'Português', objective, titleIdea);
        setSelectedTitleIdx(null);
        setState(prev => ({ ...prev, isAnalyzing: false, videoResults: results, sources, results: null }));
      }
    } catch (err: any) {
      console.error(err);
      setState(prev => ({ ...prev, isAnalyzing: false, error: "Falha na análise. Verifique sua chave e tente novamente." }));
    }
  };

  const getCTRColor = (score: number) => {
    if (score >= 90) return 'text-rose-600 bg-rose-50 border-rose-100';
    if (score >= 75) return 'text-orange-600 bg-orange-50 border-orange-100';
    return 'text-blue-600 bg-blue-50 border-blue-100';
  };

  const tagString = state.videoResults?.tags.join(', ') || '';

  if (isKeySelected === null) return null;

  if (!isKeySelected) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-8 text-center space-y-6">
          <div className="bg-indigo-100 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto rotate-3"><Key className="w-10 h-10 text-indigo-600" /></div>
          <h1 className="text-2xl font-bold">Configurar API</h1>
          <p className="text-slate-500 text-sm">Selecione uma chave de API de um projeto pago do Google Cloud.</p>
          <button onClick={() => window.aistudio.openSelectKey().then(() => setIsKeySelected(true))} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl transition-all">Selecionar Chave de API</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 pb-12 font-['Inter']">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg shadow-sm shadow-indigo-200"><TrendingUp className="text-white w-5 h-5" /></div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase italic">TrendQuest</h1>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => { setActiveTab('explorer'); setState(prev => ({...prev, results: null, videoResults: null, sources: []})); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === 'explorer' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
            >
              <Search className="w-3 h-3" /> Explorer
            </button>
            <button 
              onClick={() => { setActiveTab('optimizer'); setState(prev => ({...prev, results: null, videoResults: null, sources: []})); }}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${activeTab === 'optimizer' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
            >
              <Video className="w-3 h-3" /> Video Studio
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <section className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-6 md:p-10 mb-8">
          <form onSubmit={handleAnalyze} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="md:col-span-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1"><Globe className="w-3 h-3" /> Mercado</label>
                <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none font-bold text-sm appearance-none cursor-pointer hover:border-indigo-300 transition-colors">
                  {COUNTRIES.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              
              {activeTab === 'explorer' && (
                <>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">O que você quer pesquisar?</label>
                    <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-indigo-500 transition-colors" />
                      <input type="text" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Ex: 'como usar canva no celular'" className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-sm" />
                    </div>
                  </div>
                  <div className="md:col-span-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Rede</label>
                    <div className="flex p-1 bg-slate-100 rounded-2xl">
                      {['Google', 'YouTube', 'Both'].map(p => (
                        <button key={p} type="button" onClick={() => setPlatform(p as SearchPlatform)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${platform === p ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}>{p}</button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {activeTab === 'optimizer' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <MessageSquareText className="w-3 h-3" /> Roteiro ou Ideia do Vídeo
                    </label>
                    <textarea value={videoContent} onChange={(e) => setVideoContent(e.target.value)} placeholder="Do que fala o seu vídeo? Cole aqui..." className="w-full h-40 p-5 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-sm resize-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Star className="w-3 h-3" /> Sua Sugestão de Título (Será Avaliada)
                    </label>
                    <textarea value={titleIdea} onChange={(e) => setTitleIdea(e.target.value)} placeholder="Qual título você pensou? Vou te falar se é bom e como melhorar..." className="w-full h-40 p-5 bg-indigo-50/50 border border-indigo-100 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium text-sm resize-none" />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="w-64">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Objetivo Estratégico</label>
                    <div className="flex p-1 bg-slate-100 rounded-2xl">
                      {(['Informative', 'Viral', 'Auto'] as OptimizationObjective[]).map(o => (
                        <button key={o} type="button" onClick={() => setObjective(o)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${objective === o ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}>{o}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button disabled={state.isAnalyzing || (activeTab === 'explorer' ? !keyword : !videoContent)} type="submit" className="w-full py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3">
              <Sparkles className="w-5 h-5" /> {state.isAnalyzing ? 'Rob está trabalhando no Grounding...' : (activeTab === 'explorer' ? 'Explorar Mercado' : 'Avaliar & Melhorar Título')}
            </button>
          </form>
        </section>

        {state.error && (
          <div className="mb-8 p-5 bg-rose-50 border border-rose-100 rounded-3xl text-rose-600 text-sm font-bold flex items-center gap-3">
            <AlertCircle className="w-5 h-5" /> {state.error}
          </div>
        )}

        {state.results && activeTab === 'explorer' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in duration-500">
            <div className="lg:col-span-3">
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-5">O que as pessoas buscam</th>
                      <th className="px-6 py-5">Status</th>
                      <th className="px-6 py-5">Tipo</th>
                      <th className="px-6 py-5 text-right">Volume</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {state.results.sort((a,b) => b.popularityRank - a.popularityRank).map((res, i) => (
                      <tr key={i} className="group hover:bg-indigo-50/20 transition-colors">
                        <td className="px-6 py-6">
                          <p className="font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">"{res.term}"</p>
                          <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">{res.intent}</p>
                        </td>
                        <td className="px-6 py-6">
                          <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full border ${res.trendStatus === 'Breakout' || res.trendStatus === 'Rising' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-500 border-slate-100'}`}>{res.trendStatus}</span>
                        </td>
                        <td className="px-6 py-6">
                          <span className="text-[10px] font-black uppercase text-slate-400">{res.type}</span>
                        </td>
                        <td className="px-6 py-6 text-right font-black text-slate-800 tabular-nums">{res.popularityRank}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <SourcesSidebar sources={state.sources} />
          </div>
        )}

        {state.videoResults && activeTab === 'optimizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-8 space-y-8">
              
              {/* ORIGINAL TITLE EVALUATION */}
              {state.videoResults.originalTitleEvaluation && titleIdea && (
                <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none transition-transform group-hover:scale-110">
                    <Star className="w-32 h-32" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                       <span className="bg-white/20 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Avaliação do seu Título</span>
                       <span className="bg-indigo-400/30 px-3 py-1 rounded-full text-[10px] font-bold">Nota: {state.videoResults.originalTitleEvaluation.score}/100</span>
                    </div>
                    <h3 className="text-2xl font-black mb-4 italic leading-tight">"{titleIdea}"</h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                         <div className="mt-1 bg-white/20 p-1 rounded-full"><Check className="w-3 h-3" /></div>
                         <p className="text-indigo-50 font-medium">{state.videoResults.originalTitleEvaluation.critique}</p>
                      </div>
                      <div className="flex items-start gap-3">
                         <div className="mt-1 bg-white/20 p-1 rounded-full"><Zap className="w-3 h-3" /></div>
                         <p className="text-indigo-50 font-bold">Dica do Rob: {state.videoResults.originalTitleEvaluation.improvementPotential}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TITLES SECTION */}
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 md:p-10">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                    <MousePointerClick className="w-4 h-4 text-rose-500" /> Melhores Títulos (Copyright com IA)
                  </h3>
                  <button disabled={state.isAnalyzing} onClick={() => handleAnalyze()} className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50">
                    <RefreshCw className={`w-3 h-3 ${state.isAnalyzing ? 'animate-spin' : ''}`} /> {state.isAnalyzing ? 'Gerando...' : 'Regerar Opções'}
                  </button>
                </div>
                <div className="space-y-4">
                  {state.videoResults.titles.map((t, i) => (
                    <div key={i} className="relative group">
                      <button 
                        onClick={() => setSelectedTitleIdx(i)} 
                        className={`w-full text-left p-6 pr-16 rounded-3xl border-2 transition-all relative overflow-hidden ${selectedTitleIdx === i ? 'border-indigo-600 bg-indigo-50/40 shadow-xl scale-[1.01]' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                             <div className="flex flex-wrap items-center gap-3 mb-3">
                               <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${getCTRColor(t.ctrScore)}`}>{t.ctrScore}% Impacto</div>
                               <span className="text-[10px] font-black uppercase text-slate-400 flex items-center gap-1 italic"><Target className="w-2.5 h-2.5" /> Foco: "{t.marketMatch}"</span>
                             </div>
                             <p className={`text-lg font-black leading-tight transition-colors ${selectedTitleIdx === i ? 'text-indigo-950' : 'text-slate-900'}`}>{t.text}</p>
                          </div>
                          {selectedTitleIdx === i && <div className="bg-indigo-600 text-white p-1 rounded-full shrink-0"><Check className="w-4 h-4" /></div>}
                        </div>
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleCopy(t.text, `title-${i}`); }}
                        className="absolute right-6 top-1/2 -translate-y-1/2 p-3 bg-white hover:bg-indigo-600 hover:text-white rounded-2xl transition-all shadow-md border border-slate-100 group/copy"
                        title="Copiar Título"
                      >
                        {copied === `title-${i}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* DYNAMIC DESCRIPTION BOX */}
              {selectedTitleIdx !== null && (
                <div className="bg-slate-900 rounded-[2rem] p-10 text-white shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 border border-slate-800">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2"><FileText className="w-4 h-4" /> Descrição SEO Limpa</h3>
                    <button onClick={() => handleCopy(state.videoResults!.titles[selectedTitleIdx].description, 'desc')} className="p-2.5 bg-slate-800 rounded-xl hover:bg-slate-700 transition-colors">
                      {copied === 'desc' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-lg font-medium leading-relaxed text-slate-300">{state.videoResults.titles[selectedTitleIdx].description}</p>
                </div>
              )}

              {/* PULO DO GATO SECTION */}
              {state.videoResults.puloDoGato && (
                <div className="bg-amber-50 rounded-[2.5rem] p-10 border-2 border-amber-200 shadow-sm relative group overflow-hidden">
                   <div className="absolute top-0 right-0 p-8 opacity-5 -rotate-12 pointer-events-none group-hover:rotate-0 transition-transform">
                     <Star className="w-40 h-40 text-amber-900" />
                   </div>
                   <h3 className="text-sm font-black uppercase tracking-widest text-amber-900 mb-4 flex items-center gap-2">
                     <Zap className="w-5 h-5 fill-amber-500 text-amber-500" /> O Pulo do Gato (Extra do Rob)
                   </h3>
                   <p className="text-xl font-bold text-amber-950 leading-relaxed italic">
                     "{state.videoResults.puloDoGato}"
                   </p>
                </div>
              )}

              {/* YOUTUBE TAGS SECTION */}
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-8 md:p-10">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-800 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-indigo-500" /> Tags para o YouTube (Foco em Cliques)</h3>
                    <p className="text-[10px] text-slate-400 mt-2 font-bold italic">Copie e cole direto no campo de Tags do seu vídeo.</p>
                  </div>
                  <button onClick={() => handleCopy(tagString, 'tags-comma')} className="flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                    {copied === 'tags-comma' ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copiar Tudo
                  </button>
                </div>
                <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-sm font-medium text-slate-600 leading-loose break-words whitespace-pre-wrap min-h-[100px]">
                  {state.isAnalyzing ? "Calculando tags de mercado..." : (tagString || "Nenhuma tag gerada ainda.")}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-8">
              <SourcesSidebar sources={state.sources} context={state.videoResults.explanation} />
            </div>
          </div>
        )}

        {!state.results && !state.videoResults && !state.isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-40 bg-white rounded-[3.5rem] border-2 border-dashed border-slate-200">
             <div className="p-8 bg-slate-50 rounded-[2rem] mb-8 shadow-inner">{activeTab === 'explorer' ? <Search className="w-12 h-12 text-slate-300" /> : <Video className="w-12 h-12 text-slate-300" />}</div>
             <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Hub de Inteligência</h2>
             <p className="text-slate-500 font-medium mt-3 max-w-sm text-center">
               {activeTab === 'explorer' ? 'Descubra o que o seu público está digitando no Google agora mesmo.' : 'Me dê sua ideia e seu título, e eu vou te falar o que o mercado acha dele.'}
             </p>
          </div>
        )}
      </main>
    </div>
  );
};

const SourcesSidebar = ({ sources, context }: { sources: any[], context?: string }) => (
  <div className="space-y-6">
    {context && (
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-6">Análise do Rob</h4>
        <p className="text-base font-medium leading-relaxed italic">"{context}"</p>
      </div>
    )}
    <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Globe className="w-3 h-3 text-indigo-500" /> Verificação no Google</h3>
      <div className="space-y-4">
        {sources.map((s, i) => (
          <a key={i} href={s.uri} target="_blank" className="block p-5 bg-slate-50 border border-slate-100 rounded-3xl hover:border-indigo-300 transition-all group shadow-sm">
            <p className="text-xs font-bold text-slate-800 line-clamp-2 leading-relaxed mb-3 group-hover:text-indigo-600">{s.title}</p>
            <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest">
              <ExternalLink className="w-3 h-3" />
              <span className="truncate">{new URL(s.uri).hostname}</span>
            </div>
          </a>
        ))}
        {sources.length === 0 && <p className="text-xs text-slate-400 font-medium italic text-center py-4">Nenhuma fonte externa no momento.</p>}
      </div>
    </div>
  </div>
);

export default App;
