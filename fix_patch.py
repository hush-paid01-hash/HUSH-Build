from pathlib import Path
p=Path("patch_cloud.py")
lines=p.read_text().splitlines()
markup="""<Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Privacy and browser preferences</Text><Pressable onPress={()=>setPage('ACCOUNT')} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>HUSH account & cloud sync</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{session?.user?.email||'Sign in to keep your account and browser data'}</Text></View><Text style={s.edit}>{session?'ACCOUNT':'SIGN IN →'}</Text></Pressable>"""
lines[72]="account = "+repr(markup)
p.write_text("\n".join(lines)+"\n")
