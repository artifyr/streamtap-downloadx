"use client";

import { useState, useRef } from "react";
import Header from "../components/Header";
import ResultCard from "../components/ResultCard";
import Toast from "../components/Toast";
import { PROXIES, extractVideoInfo } from "../utils/extractor";
import { ExtractedItem } from "../types";

export default function Home() {
  const [urls, setUrls] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState("");
  const [proxyText, setProxyText] = useState("");
  const [extractedItems, setExtractedItems] = useState<ExtractedItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  
  const currentProxyIndex = useRef(0);

  const showMessage = (text: string) => {
    setToastMsg(text);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2500);
  };

  const fetchWithRetry = async (url: string, attempt = 0): Promise<ExtractedItem> => {
    const proxyFn = PROXIES[currentProxyIndex.current];
    const targetUrl = url.trim().replace('/e/', '/v/'); 
    
    setProxyText(`Using Proxy #${currentProxyIndex.current + 1}...`);

    try {
      const response = await fetch(proxyFn(targetUrl));
      if (!response.ok) throw new Error("Proxy failed");
      
      const html = await response.text();
      const info = extractVideoInfo(html);

      if (info) return { ...info, success: true };
      throw new Error("Parser failed to find links");
    } catch (err) {
      if (attempt < PROXIES.length - 1) {
        currentProxyIndex.current = (currentProxyIndex.current + 1) % PROXIES.length;
        return await fetchWithRetry(url, attempt + 1);
      }
      return { title: url, directLink: "", error: "Extraction failed.", success: false };
    }
  };

  const handleExtract = async () => {
    const lines = urls.split('\n').map(l => l.trim()).filter(l => l.length > 5);
    if (lines.length === 0) return;

    setExtractedItems([]);
    setShowResults(false);
    setIsExtracting(true);
    setProgress(0);

    const newExtractedItems: ExtractedItem[] = [];

    for (let i = 0; i < lines.length; i++) {
      const currentProgress = Math.round(((i) / lines.length) * 100);
      setProgress(currentProgress);
      setProgressText(`Processing: ${i + 1}/${lines.length}`);

      const result = await fetchWithRetry(lines[i]);
      newExtractedItems.push(result);
      // Update state incrementally so results appear one by one
      setExtractedItems(prev => [...prev, result]);
      setShowResults(true);
    }

    setProgress(100);
    setProgressText(`Processing: ${lines.length}/${lines.length}`);
    setIsExtracting(false);
    setProxyText("Finished!");
  };

  const triggerDownload = (url: string, filename: string) => {
    if (!url) return;
    const anchor = document.createElement('a');
    anchor.style.display = 'none';
    anchor.href = url;
    anchor.setAttribute('download', filename || 'video.mp4');
    anchor.setAttribute('target', '_blank'); 
    document.body.appendChild(anchor);
    anchor.click();
    setTimeout(() => document.body.removeChild(anchor), 100);
  };

  const handleDownloadAll = async () => {
    const successfulItems = extractedItems.filter(i => i.success);
    if (successfulItems.length === 0) return;
    
    showMessage(`Starting bulk download...`);
    
    for (let i = 0; i < successfulItems.length; i++) {
      const item = successfulItems[i];
      const sanitizedName = item.title.replace(/[^a-z0-9]/gi, '_') + '.mp4';
      
      triggerDownload(item.directLink, sanitizedName);
      
      if (i < successfulItems.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
    showMessage("All download requests sent!");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showMessage("Copied link!");
    }).catch(() => {
      // Fallback
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showMessage("Copied link!");
    });
  };

  const handleCopyAll = () => {
    const successfulItems = extractedItems.filter(i => i.success);
    if (successfulItems.length === 0) return;
    const links = successfulItems.map(i => i.directLink).join('\n');
    copyToClipboard(links);
    showMessage(`Copied all links!`);
  };

  const handleClear = () => {
    setUrls("");
    setExtractedItems([]);
    setShowResults(false);
    setIsExtracting(false);
    setProgress(0);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Header />

      {/* Input Section */}
      <div className="glass rounded-3xl p-6 mb-8">
        <label className="block text-sm font-semibold mb-3 text-white/80 tracking-wide">
          Paste Streamtape Links (one per line):
        </label>
        <textarea 
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
          className="w-full h-40 glass-input rounded-2xl p-5 text-sm transition-all placeholder-white/30 resize-none tracking-wide leading-relaxed" 
          placeholder={"https://streamtape.com/v/xxxxxxx\nhttps://stape.fun/v/yyyyyyy"}
        />
        
        <div className="mt-5 flex flex-col sm:flex-row gap-4">
          <button 
            onClick={handleExtract}
            disabled={isExtracting || !urls.trim()}
            className={`flex-1 glass-btn-primary text-white font-semibold tracking-wide py-3 px-6 rounded-2xl active:scale-[0.98] ${
              (isExtracting || !urls.trim()) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Start Extraction
          </button>
          <button 
            onClick={handleClear}
            className="glass-btn text-white/90 font-semibold tracking-wide py-3 px-8 rounded-2xl active:scale-[0.98]"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Status/Progress */}
      {(isExtracting || progress > 0) && (
        <div className="mb-8 px-2">
          <div className="flex justify-between text-xs font-semibold mb-3 text-white/60 tracking-wider">
            <span>{progressText || "Processing..."}</span>
            <span className="italic text-white/80">{proxyText || "Checking proxies..."}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-white/80 h-1.5 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {showResults && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2 px-2">
            <h2 className="text-xl font-medium tracking-wide text-white/90">Ready to Download</h2>
            <div className="flex flex-wrap gap-3">
              <button 
                onClick={handleCopyAll} 
                className="text-xs text-white/60 hover:text-white underline font-medium transition-colors"
              >
                Copy All Links
              </button>
              <button 
                onClick={handleDownloadAll} 
                className="glass-btn-primary text-[11px] px-5 py-2.5 rounded-xl font-bold tracking-wide text-white active:scale-95"
              >
                Download All (Sequential)
              </button>
            </div>
          </div>
          <div className="grid gap-4">
            {extractedItems.map((item, index) => (
              <ResultCard 
                key={index} 
                item={item} 
                onCopy={copyToClipboard} 
                onDownload={triggerDownload} 
              />
            ))}
          </div>
        </div>
      )}

      <Toast message={toastMsg} visible={toastVisible} />
    </div>
  );
}
