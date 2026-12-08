import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";

const BASE = import.meta.env.BASE_URL;
const P1 = { id: "k9jraNAGPNc", name: "富士みち①", title: "富士山をゼロ合目から登る「富士みち」を歩いてみた①｜ゼロ合目〜五合目 編" };
const P2 = { id: "VUqcbBXcEJ4", name: "富士みち②", title: "富士山をゼロ合目から登る「富士みち」を歩いてみた②｜五合目〜富士山頂 編" };
const yt = (p, s) => `https://www.youtube.com/watch?v=${p.id}&t=${Math.floor(s)}s`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const END = 3;

/* Same shots and lines as the render script (yamap-work/render.py). d = seconds in the ad, src = second in the source film. */
const ADS = [
  { id: "kengai", tab: "圏外でも", feature: "電波が届かなくても、現在地がわかる", shots: [
    [P1, 81.2, 3.4, "ここ、圏外。"], [P2, 362, 2.8, "でも、YAMAPなら"], [P2, 350, 3.3, "いまどこにいるか、わかる。"]] },
  { id: "hazure", tab: "ルート外れ警告", feature: "道をそれたら、知らせてくれる", shots: [
    [P1, 216, 3.2, "この道で、合ってるかな。"], [P2, 138, 3.8, "道をそれたら、"], [P2, 126, 4.2, "スマホが知らせてくれる。"]] },
  { id: "mimamori", tab: "みまもり機能", feature: "いまどこを歩いているか、家族に届く", shots: [
    [P2, 368, 2.9, "家で、待っている人がいる。"], [P2, 371, 2.7, "いまどこを歩いているか、"], [P2, 111, 2.9, "家族に届く。"]] },
].map((a) => { let t = 0; const shots = a.shots.map(([film, src, d, line]) => { const s = { film, src, d, line, at: t }; t += d; return s; });
  return { ...a, shots, endAt: t, total: t + END }; });

function Strip() {
  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-ink text-white text-[12px] sm:text-[13px] text-center py-1.5 px-3">
      Dhruv Palejaによる非公式コンセプト<span className="hidden sm:inline">です（YAMAPの公式サイトではありません）</span>
    </div>
  );
}

function Header() {
  return (
    <header className="pt-[30px] bg-white">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 h-[72px] flex items-center justify-between">
        <img src={`${BASE}img/logo.svg`} alt="YAMAP" className="h-[26px] w-auto" />
        <a href="#me" className="text-[14px] font-bold bg-mist hover:bg-[#e4e4e4] rounded-full px-5 py-2.5">作った人</a>
      </div>
    </header>
  );
}

/* Hero: the signal bars drain to 圏外, then YAMAP's red location dot turns on and the headline lands. */
function useSequence(run) {
  const reduce = useReducedMotion();
  const [st, setSt] = useState(reduce ? { bars: 0, dot: true } : { bars: 4, dot: false });
  useEffect(() => {
    if (reduce) { setSt({ bars: 0, dot: true }); return; }
    setSt({ bars: 4, dot: false });
    const ids = [3, 2, 1, 0].map((b, i) => setTimeout(() => setSt({ bars: b, dot: false }), 700 + i * 420));
    ids.push(setTimeout(() => setSt({ bars: 0, dot: true }), 700 + 4 * 420 + 650));
    return () => ids.forEach(clearTimeout);
  }, [run, reduce]);
  return st;
}

function Bars({ n }) {
  return (
    <svg viewBox="0 0 44 32" className="w-[38px] h-auto" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 11} y={24 - i * 7} width="7" height={8 + i * 7} rx="1.5"
          fill={i < n ? "#fff" : "rgba(255,255,255,.22)"} style={{ transition: "fill .25s" }} />
      ))}
    </svg>
  );
}

function Hero() {
  const [run, setRun] = useState(0);
  const { bars, dot } = useSequence(run);
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <video className="absolute inset-0 -z-10 w-full h-full object-cover" src={`${BASE}v/hero.mp4`} poster={`${BASE}v/hero.jpg`}
        autoPlay muted loop playsInline aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.66),rgba(0,0,0,.35)_55%,rgba(0,0,0,.12))]" />
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 min-h-[78svh] sm:min-h-[640px] flex flex-col justify-end pb-14 sm:pb-20 pt-24">
        <div className="flex items-center gap-4 h-10" aria-live="polite">
          <Bars n={bars} />
          <span className={`text-[15px] font-bold transition-opacity duration-300 ${bars === 0 ? "opacity-100" : "opacity-0"}`}>圏外</span>
          <span className="relative ml-2 w-4 h-4" aria-hidden="true">
            {dot && <><span className="ping absolute inset-0 rounded-full bg-red" /><span className="absolute inset-0 rounded-full bg-red ring-[3px] ring-white" /></>}
          </span>
          <span className={`text-[15px] font-bold transition-opacity duration-500 ${dot ? "opacity-100" : "opacity-0"}`}>現在地</span>
        </div>
        <h1 className="round mt-6 font-extrabold text-[50px] leading-[1.18] sm:text-[92px] sm:leading-[1.12] tracking-[.01em]">
          {["圏外でも、", "迷わない。"].map((l, i) => (
            <motion.span key={l + run} className="block" initial={{ opacity: 0, y: 26 }} animate={dot ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
              transition={{ duration: 0.6, delay: i * 0.18, ease: [0.2, 0.7, 0.2, 1] }}>{l}</motion.span>
          ))}
        </h1>
        <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.9] max-w-[42em] text-white/90">
          YAMAPの「富士みち」の映像から、アプリの縦型広告を3本作りました。<br className="hidden sm:block" />
          圏外でも現在地がわかること。ルート外れ警告。みまもり機能。
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="#ads" className="bg-white text-ink font-bold rounded-full px-8 py-4 text-[16px] hover:bg-mist">広告を見る</a>
          <button onClick={() => setRun((r) => r + 1)} className="text-[15px] font-bold text-white/85 hover:text-white border-b border-white/40 pb-0.5">もう一度、圏外にする</button>
        </div>
      </div>
    </section>
  );
}

/* The interactive part: pick a feature, its ad plays, and the shot list follows along. Tap a shot to jump to it. */
function Ads() {
  const [ai, setAi] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const v = useRef(null);
  const box = useRef(null);
  const autoplay = useRef(false);
  const a = ADS[ai];
  let cur = a.shots.length; a.shots.forEach((s, i) => { if (t >= s.at && t < s.at + s.d) cur = i; });
  const start = (el) => el.play().catch(() => {});
  const pick = (i) => { if (i !== ai) { autoplay.current = true; setAi(i); setT(0); } };
  const jump = (at) => {
    if (window.innerWidth < 1024 && box.current) box.current.scrollIntoView({ behavior: "smooth", block: "start" });
    if (v.current) { v.current.currentTime = at + 0.05; start(v.current); }
  };
  const onMeta = () => { if (autoplay.current && v.current) { autoplay.current = false; start(v.current); } };
  const toggle = () => { const el = v.current; if (el.paused) start(el); else el.pause(); };
  return (
    <section id="ads" className="bg-mist scroll-mt-8">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 py-16 sm:py-24">
        <h2 className="round font-extrabold text-[34px] sm:text-[52px] leading-[1.3]">機能ひとつに、広告ひとつ。</h2>
        <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.9] text-grey max-w-[48em]">
          どれも音なしで伝わるように作りました。言葉は画面に大きく、最後はアプリのダウンロードへ。
        </p>
        <div role="tablist" aria-label="広告" className="mt-8 flex flex-wrap gap-2">
          {ADS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === ai} onClick={() => pick(i)}
              className={`rounded-full px-6 py-3 text-[15px] font-bold transition-colors ${i === ai ? "bg-ink text-white" : "bg-white text-ink hover:bg-[#e4e4e4]"}`}>
              {x.tab}
            </button>
          ))}
        </div>
        <div className="mt-10 grid lg:grid-cols-[auto_1fr] gap-10 lg:gap-16 items-start">
          <div ref={box} className="mx-auto lg:mx-0 w-full max-w-[320px] lg:sticky lg:top-16 scroll-mt-10">
            <div className="relative rounded-[14px] overflow-hidden bg-ink">
              <video ref={v} key={a.id} className="w-full aspect-[9/16] block" src={`${BASE}v/yamap-${a.id}.mp4`} poster={`${BASE}v/yamap-${a.id}.jpg`}
                playsInline muted preload="metadata" onLoadedMetadata={onMeta} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
              <button onClick={toggle} className="absolute left-3 bottom-3 bg-ink/85 hover:bg-ink text-white rounded-full px-5 py-2.5 text-[14px] font-bold">
                {playing ? "一時停止" : "再生する"}
              </button>
            </div>
            <div className="mt-3 h-[3px] bg-rule rounded-full overflow-hidden">
              <div className="h-full bg-red" style={{ width: `${Math.min(100, (t / a.total) * 100)}%` }} />
            </div>
            <a href={`${BASE}v/yamap-${a.id}.mp4`} download className="mt-4 inline-block text-[14px] font-bold border-b border-ink/30 hover:border-ink pb-0.5">
              この広告をダウンロード
            </a>
          </div>
          <div>
            <AnimatePresence mode="wait">
              <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <h3 className="round font-extrabold text-[26px] sm:text-[34px] leading-[1.4]">{a.feature}</h3>
                <ol className="mt-6 border-t border-rule">
                  {a.shots.map((s, i) => {
                    const on = i === cur;
                    return (
                      <li key={i}>
                        <button onClick={() => jump(s.at)} aria-current={on ? "step" : undefined}
                          className={`w-full text-left grid grid-cols-[4.2rem_1fr] sm:grid-cols-[5.5rem_1fr] gap-x-4 items-baseline py-5 border-b border-rule transition-colors ${on ? "bg-white" : "hover:bg-white/60"}`}>
                          <span className={`pl-3 text-[15px] tabular-nums font-bold ${on ? "text-red" : "text-grey"}`}>{s.at.toFixed(1)}秒</span>
                          <span>
                            <span className={`block round font-extrabold text-[20px] sm:text-[24px] leading-[1.45] ${on ? "text-ink" : "text-ink/70"}`}>{s.line}</span>
                            <span className="block mt-1.5 text-[13px] text-grey">
                              元の映像：{s.film.name} {mmss(s.src)} から {s.d}秒
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  <li>
                    <button onClick={() => jump(a.endAt)} className={`w-full text-left grid grid-cols-[4.2rem_1fr] sm:grid-cols-[5.5rem_1fr] gap-x-4 items-baseline py-5 border-b border-rule transition-colors ${cur === a.shots.length && t > 0 ? "bg-white" : "hover:bg-white/60"}`}>
                      <span className="pl-3 text-[15px] tabular-nums font-bold text-grey">{a.endAt.toFixed(1)}秒</span>
                      <span>
                        <span className="block round font-extrabold text-[20px] sm:text-[24px] leading-[1.45] text-ink/70">最後にロゴとダウンロード</span>
                        <span className="block mt-1.5 text-[13px] text-grey">「{a.feature}」の一文と、黒いボタン</span>
                      </span>
                    </button>
                  </li>
                </ol>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 py-16 sm:py-24 grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-20">
        <figure>
          <blockquote className="round font-extrabold text-[28px] sm:text-[40px] leading-[1.5]">
            「電波の届かない<br />山の中でも、<br />現在地と進行方向がわかる」
          </blockquote>
          <figcaption className="mt-4 text-[14px] text-grey">ヤマップの募集ページ（YAMAP Ads 事業企画）より</figcaption>
        </figure>
        <div className="text-[16px] leading-[2] space-y-5 max-w-[34em]">
          <p>YAMAPのチャンネルには、山を歩く美しい映像がたくさんあります。でも、アプリのいちばんの強みを短く見せる縦型の広告は、まだ見当たりませんでした。</p>
          <p>そこで「富士みち」の2本から場面を選び、募集ページに書かれている3つの機能を、それぞれ一本の広告にしました。どれも12秒から14秒です。</p>
          <p>新しい山の映像が出るたびに、同じ形で広告を増やせます。</p>
        </div>
      </div>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 pb-16 sm:pb-24 grid sm:grid-cols-2 gap-6">
        {[P1, P2].map((p) => (
          <a key={p.id} href={yt(p, 0)} className="group block">
            <img src={`${BASE}img/${p.id}.jpg`} alt="" className="w-full aspect-video object-cover rounded-[10px]" loading="lazy" />
            <span className="block mt-3 text-[14px] leading-[1.7] font-bold group-hover:underline">{p.title}</span>
            <span className="block text-[13px] text-grey">YAMAPのYouTubeチャンネル</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Me() {
  return (
    <section id="me" className="bg-ink text-white scroll-mt-8">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 py-16 sm:py-24 grid lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-20">
        <h2 className="round font-extrabold text-[38px] sm:text-[56px] leading-[1.25]">はじめまして、<br />Dhruvです。</h2>
        <div className="text-[16px] leading-[2] space-y-5 max-w-[34em] text-white/85">
          <p>インド・ムンバイに住む20歳です。ウェブ制作、動画編集、SEO、広告運用をしています。Soul Yatriの占いアプリは5,000人の占い師に使われています。</p>
          <p>YAMAP Adsの事業企画の募集を拝見して、この広告案を作りました。日本での勤務は難しいのですが、広告づくりや動画の編集なら、ムンバイからリモートでお手伝いできます。</p>
          <p className="flex flex-wrap gap-x-7 gap-y-2 pt-2 text-[15px] font-bold text-white [&>a]:border-b [&>a]:border-white/40 hover:[&>a]:border-white [&>a]:pb-0.5">
            <a href="https://dhruvpaleja.vercel.app">作ったもの</a>
            <a href="https://www.youtube.com/@dhruvpaleja4090">YouTube</a>
            <a href="https://x.com/dhruvpaleja_19">X</a>
            <a href="https://www.instagram.com/dhruvpaleja19/">Instagram</a>
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="mx-auto max-w-[1200px] px-5 sm:px-10 py-10 text-[13px] leading-[1.9] text-grey">
        <p className="max-w-[60em]">
          Dhruv Palejaによる非公式のコンセプトです。株式会社ヤマップが作成・承認したものではなく、関係もありません。映像はYAMAPのYouTubeチャンネルの「富士みち」2本（YAMAP制作）から使い、アイデアを見せるためだけに使っています。このページでは何も販売せず、データも集めません。
        </p>
        <p className="mt-2 max-w-[60em]">Unofficial concept by Dhruv Paleja. Not made by, endorsed by, or affiliated with YAMAP Inc. Footage from YAMAP&rsquo;s own YouTube films, used only to show the idea.</p>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.12 });
    let id; const raf = (t) => { l.raf(t); id = requestAnimationFrame(raf); }; id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); l.destroy(); };
  }, []);
  return (
    <>
      <Strip />
      <Header />
      <main>
        <Hero />
        <Ads />
        <Why />
        <Me />
      </main>
      <Footer />
    </>
  );
}
