from pathlib import Path
p=Path("/home/ubuntu/.exza-remote-connection/workspace/HUSH-Browser/App.tsx")
s=p.read_text()
s=s.replace("import WebView from 'react-native-webview';","import WebView from 'react-native-webview';\nimport { supabase } from './lib/supabase';\nimport type { Session } from '@supabase/supabase-js';")
s=s.replace(" const [themeMode,setThemeMode] = useState<'dark'|'light'>('dark');"," const [themeMode,setThemeMode] = useState<'dark'|'light'>('dark');\n const [session,setSession] = useState<Session|null>(null);\n const [accountEmail,setAccountEmail] = useState('');\n const [accountPassword,setAccountPassword] = useState('');\n const [accountBusy,setAccountBusy] = useState(false);\n const [accountMode,setAccountMode] = useState<'signin'|'signup'>('signin');\n const [cloudReady,setCloudReady] = useState(false);\n const [cloudStatus,setCloudStatus] = useState('Sign in to back up your browser data');")
needle=" useEffect(() => { if (ready) AsyncStorage.setItem(STORE.theme,themeMode).catch(()=>{}); },[themeMode,ready]);"
addition=needle+"""
 useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event,nextSession) => {
   setSession(nextSession);
   setCloudReady(false);
   setCloudStatus(nextSession ? 'Preparing your cloud data…' : 'Sign in to back up your browser data');
  });
  supabase.auth.getSession().then(({data}) => setSession(data.session));
  return () => subscription.unsubscribe();
 },[]);
 useEffect(() => {
  if (!ready || !session?.user) return;
  let cancelled=false;
  (async()=>{
   try {
    const {data,error}=await supabase.from('browser_sync').select('*').eq('user_id',session.user.id).maybeSingle();
    if(error) throw error;
    if(data) {
     const merge=(local:any[],remote:any[])=>Array.from(new Map([...remote,...local].filter(x=>x&&x.url).map(x=>[x.url,x])).values()).slice(0,200);
     setBookmarks(local=>merge(local,Array.isArray(data.bookmarks)?data.bookmarks:[]));
     setHistory(local=>merge(local,Array.isArray(data.history)?data.history:[]));
     const settings=data.settings||{};
     if(settings.privateMode!==undefined) setPrivateMode(!!settings.privateMode);
     if(settings.protectionEnabled!==undefined) setProtectionEnabled(!!settings.protectionEnabled);
     if(settings.themeMode==='dark'||settings.themeMode==='light') setThemeMode(settings.themeMode);
     if(Number.isFinite(settings.pageTextSize)) setPageTextSize(Math.max(80,Math.min(160,settings.pageTextSize)));
     if(Array.isArray(data.tabs)&&data.tabs.length) {
      const cloudTabs=data.tabs.filter((x:any)=>x&&typeof x.id==='number'&&typeof x.url==='string'&&typeof x.title==='string').slice(0,20);
      if(cloudTabs.length){setTabs(cloudTabs);const active=cloudTabs.find((x:Tab)=>x.id===settings.activeId)||cloudTabs[0];setActiveId(active.id);setCurrentUrl(active.url);setAddress(active.url);setPage(active.url?'BROWSER':'HOME');}
     }
    }
    if(!cancelled){setCloudReady(true);setCloudStatus('Cloud sync is on');}
   } catch(e:any) {if(!cancelled){setCloudReady(true);setCloudStatus('Cloud sync issue: '+(e?.message||'try again'));}}
  })();
  return ()=>{cancelled=true;};
 },[ready,session?.user?.id]);
 useEffect(() => {
  if(!ready||!session?.user||!cloudReady)return;
  const payload={user_id:session.user.id,bookmarks,history,settings:{privateMode,protectionEnabled,themeMode,pageTextSize,activeId},tabs:privateMode?[]:tabs.slice(0,20),updated_at:new Date().toISOString()};
  supabase.from('browser_sync').upsert(payload,{onConflict:'user_id'}).then(({error})=>{if(error)setCloudStatus('Sync issue: '+error.message);else setCloudStatus('All browser data synced');});
 },[ready,session?.user?.id,cloudReady,bookmarks,history,privateMode,protectionEnabled,themeMode,pageTextSize,tabs,activeId]);
 const submitAccount = async () => {
  const email=accountEmail.trim().toLowerCase();
  if(!email||!accountPassword){Alert.alert('Missing details','Enter your email and password.');return;}
  if(accountPassword.length<8){Alert.alert('Password too short','Use at least 8 characters.');return;}
  setAccountBusy(true);
  try {
   const result=accountMode==='signup'
    ? await supabase.auth.signUp({email,password:accountPassword})
    : await supabase.auth.signInWithPassword({email,password:accountPassword});
   if(result.error) throw result.error;
   if(accountMode==='signup'&&!result.data.session) Alert.alert('Check your email','Confirm your email address, then return to HUSH and sign in.');
   else {setAccountPassword('');setCloudStatus('Account connected. Preparing sync…');}
  } catch(e:any){Alert.alert('Account error',e?.message||'Could not connect your account.');}
  finally{setAccountBusy(false);}
 };
 const signOutAccount = async () => {
  const {error}=await supabase.auth.signOut();
  if(error) Alert.alert('Sign out failed',error.message);
  else {setCloudReady(false);setCloudStatus('Signed out. Your local browser data stays on this phone.');}
 };
"""
if needle not in s: raise SystemExit("theme effect anchor missing")
s=s.replace(needle,addition)
# Insert account settings card in YOU page immediately after intro
anchor='<Text style={[s.sectionSub,lightTheme&&{color:\'#687184\'}]}>Privacy and browser preferences</Text>'
account = "<Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Privacy and browser preferences</Text><Pressable onPress={()=>setPage('ACCOUNT')} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>HUSH account & cloud sync</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{session?.user?.email||'Sign in to keep your account and browser data'}</Text></View><Text style={s.edit}>{session?'ACCOUNT':'SIGN IN →'}</Text></Pressable>"
if anchor not in s: raise SystemExit("YOU intro anchor missing")
s=s.replace(anchor,account,1)
# Account screen before VPN screen
anchor="  {page==='VPN' && <ScrollView contentContainerStyle={s.body}>"
account_screen="""  {page==='ACCOUNT' && <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled"><Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable><Text style={[s.sectionTitle,{marginTop:20}]}>HUSH account</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Sign in once and your bookmarks, history, tabs and browser preferences can follow you to HUSH on another device.</Text>{session?.user?<><View style={s.vaultForm}><Text style={s.fieldLabel}>SIGNED IN AS</Text><Text style={[s.tabTitle,{marginTop:8}]}>{session.user.email}</Text><Text style={[s.sectionSub,{marginTop:12}]}>{cloudStatus}</Text><Text style={[s.sectionSub,{marginTop:8}]}>Your password vault stays encrypted in this device's secure storage and is not uploaded.</Text><Pressable onPress={signOutAccount} style={s.saveButton}><Text style={s.saveButtonText}>SIGN OUT</Text></Pressable></View></>:<View style={s.vaultForm}><Text style={s.fieldLabel}>EMAIL ADDRESS</Text><TextInput value={accountEmail} onChangeText={setAccountEmail} placeholder="you@example.com" placeholderTextColor={C.muted} autoCapitalize="none" keyboardType="email-address" style={s.vaultInput}/><Text style={s.fieldLabel}>PASSWORD</Text><TextInput value={accountPassword} onChangeText={setAccountPassword} placeholder="At least 8 characters" placeholderTextColor={C.muted} secureTextEntry style={s.vaultInput}/><Pressable disabled={accountBusy} onPress={submitAccount} style={[s.saveButton,accountBusy&&{opacity:0.5}]}><Text style={s.saveButtonText}>{accountBusy?'PLEASE WAIT…':accountMode==='signin'?'SIGN IN':'CREATE ACCOUNT'}</Text></Pressable><Pressable onPress={()=>setAccountMode(v=>v==='signin'?'signup':'signin')} style={{paddingVertical:17,alignItems:'center'}}><Text style={s.edit}>{accountMode==='signin'?'NEW TO HUSH? CREATE AN ACCOUNT':'ALREADY HAVE AN ACCOUNT? SIGN IN'}</Text></Pressable><Text style={[s.sectionSub,{lineHeight:21}]}>Email confirmation may be required before your first sign-in. Your existing local bookmarks and history are preserved during cloud setup.</Text></View>}</ScrollView>}
"""
if anchor not in s: raise SystemExit("VPN anchor missing")
s=s.replace(anchor,account_screen+anchor,1)
p.write_text(s)
print("patched",len(s))
