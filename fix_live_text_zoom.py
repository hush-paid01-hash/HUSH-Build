from pathlib import Path
p=Path("App.tsx")
s=p.read_text()
s=s.replace("const changePageText = (delta:number) => {setPageTextSize(v=>Math.max(80,Math.min(160,v+delta)));};","const changePageText = (delta:number) => {setPageTextSize(v=>{const next=Math.max(80,Math.min(160,v+delta));web.current?.injectJavaScript(`(function(){var n=${next}+'%';document.documentElement.style.webkitTextSizeAdjust=n;document.documentElement.style.textSizeAdjust=n;})();true;`);return next;});};")
p.write_text(s)
