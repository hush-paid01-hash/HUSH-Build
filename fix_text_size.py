from pathlib import Path
p=Path("App.tsx")
s=p.read_text().replace("onPress={()=>web.current?.goBack() disabled={!canBack}","onPress={()=>web.current?.goBack()} disabled={!canBack}")
p.write_text(s)
