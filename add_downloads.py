from pathlib import Path
p=Path('/home/ubuntu/.exza-remote-connection/workspace/HUSH-Browser/App.tsx')
s=p.read_text()
s=s.replace("import * as SecureStore from 'expo-secure-store';", "import * as SecureStore from 'expo-secure-store';\nimport * as FileSystem from 'expo-file-system/legacy';\nimport * as Sharing from 'expo-sharing';")
s=s.replace("vaultIndex:'hush.vault.index.v1' }", "vaultIndex:'hush.vault.index.v1', downloads:'hush.downloads.v1' }")
s=s.replace("type VaultEntry = {id:string;site:string;username:string};", "type VaultEntry = {id:string;site:string;username:string};\ntype DownloadEntry = {id:string;name:string;url:string;uri:string;size?:number;downloadedAt:number};")
s=s.replace(" const [revealedPassword,setRevealedPassword] = useState('');", " const [revealedPassword,setRevealedPassword] = useState('');\n const [downloads,setDownloads] = useState<DownloadEntry[]>([]);\n const [downloadUrl,setDownloadUrl] = useState('');\n const [downloadBusy,setDownloadBusy] = useState(false);")
s=s.replace("const [b,h,p,v] = await Promise.all([AsyncStorage.getItem(STORE.bookmarks),AsyncStorage.getItem(STORE.history),AsyncStorage.getItem(STORE.private),AsyncStorage.getItem(STORE.vaultIndex)]);", "const [b,h,p,v,d] = await Promise.all([AsyncStorage.getItem(STORE.bookmarks),AsyncStorage.getItem(STORE.history),AsyncStorage.getItem(STORE.private),AsyncStorage.getItem(STORE.vaultIndex),AsyncStorage.getItem(STORE.downloads)]);")
s=s.replace("if (v) setVault(JSON.parse(v));", "if (v) setVault(JSON.parse(v));\n    if (d) setDownloads(JSON.parse(d));")
s=s.replace(" useEffect(() => { if (ready) AsyncStorage.setItem(STORE.vaultIndex,JSON.stringify(vault)).catch(()=>{}); },[vault,ready]);", " useEffect(() => { if (ready) AsyncStorage.setItem(STORE.vaultIndex,JSON.stringify(vault)).catch(()=>{}); },[vault,ready]);\n useEffect(() => { if (ready) AsyncStorage.setItem(STORE.downloads,JSON.stringify(downloads)).catch(()=>{}); },[downloads,ready]);")
anchor=" const deleteVaultEntry = (item:VaultEntry) => Alert.alert('Delete saved login?'"
idx=s.find(anchor)
if idx<0: raise SystemExit('vault delete function anchor missing')
# insert download functions before deleteVaultEntry
downloadFns=""" const downloadFile = async (rawUrl:string) => {
  const url=rawUrl.trim();
  if (!/^https?:\\/\\//i.test(url)) { Alert.alert('Invalid download URL','Use a complete http or https link.'); return; }
  if (downloadBusy) { Alert.alert('Download in progress','Wait for the current download to finish.'); return; }
  setDownloadBusy(true);
  try {
   const base=(decodeURIComponent(url.split('?')[0].split('/').pop()||'download').replace(/[^a-zA-Z0-9._-]/g,'_')||'download').slice(-100);
   const id=String(Date.now());
   const dir=(FileSystem.documentDirectory||'')+'hush-downloads/';
   await FileSystem.makeDirectoryAsync(dir,{intermediates:true});
   const target=dir+id+'-'+base;
   const result=await FileSystem.downloadAsync(url,target);
   const info=await FileSystem.getInfoAsync(result.uri);
   const item:DownloadEntry={id,name:base,url,uri:result.uri,size:info.exists&&'size' in info?info.size:undefined,downloadedAt:Date.now()};
   setDownloads(old=>[item,...old]);
   setDownloadUrl('');
   Alert.alert('Download complete',base+' is saved in HUSH Downloads.');
   setPage('DOWNLOADS');
  } catch (e) { Alert.alert('Download failed','HUSH could not save this file. The website may block downloads or require a sign-in.'); }
  finally { setDownloadBusy(false); }
 };
 const shareDownload = async (item:DownloadEntry) => {
  try { if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(item.uri,{dialogTitle:'Share '+item.name}); else Alert.alert('Sharing unavailable','File sharing is not available on this device.'); }
  catch { Alert.alert('Could not open file','The saved file may no longer be available.'); }
 };
 const removeDownload = (item:DownloadEntry) => Alert.alert('Delete download?','Remove '+item.name+' from HUSH and this device?', [{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:async()=>{await FileSystem.deleteAsync(item.uri,{idempotent:true}).catch(()=>{});setDownloads(old=>old.filter(x=>x.id!==item.id));}}]);
"""
s=s[:idx]+downloadFns+s[idx:]
s=s.replace("onNavigationStateChange={updatePage} onError=", "onNavigationStateChange={updatePage} onFileDownload={({nativeEvent})=>downloadFile(nativeEvent.downloadUrl)} onError=")
s=s.replace("{['Ad & tracker protection','VPN connection','Downloads','AI assistant'].map(item=><View key={item} style={s.setting}><Text style={s.settingName}>{item}</Text><Text style={s.coming}>NEXT BUILD</Text></View>)}", "{['Ad & tracker protection','VPN connection','AI assistant'].map(item=><View key={item} style={s.setting}><Text style={s.settingName}>{item}</Text><Text style={s.coming}>NEXT BUILD</Text></View>)}<Pressable onPress={()=>setPage('DOWNLOADS')} style={s.setting}><View><Text style={s.settingName}>Downloads</Text><Text style={s.sectionSub}>{downloads.length} files saved on this device</Text></View><Text style={s.edit}>OPEN  →</Text></Pressable>")
needle="  {page==='VAULT' && <ScrollView"
pos=s.find(needle)
if pos<0: raise SystemExit('vault page insertion point missing')
downloadPage="""  {page==='DOWNLOADS' && <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled"><Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable><Text style={[s.sectionTitle,{marginTop:20}]}>Downloads</Text><Text style={s.sectionSub}>Files downloaded from links or supported web pages are saved inside HUSH on this device.</Text><View style={s.vaultForm}><Text style={s.fieldLabel}>DOWNLOAD LINK</Text><TextInput value={downloadUrl} onChangeText={setDownloadUrl} placeholder="https://example.com/file.pdf" placeholderTextColor={C.muted} autoCapitalize="none" autoCorrect={false} keyboardType="url" style={s.vaultInput}/><Pressable disabled={downloadBusy} onPress={()=>downloadFile(downloadUrl)} style={[s.saveButton,downloadBusy&&{opacity:0.5}]}><Text style={s.saveButtonText}>{downloadBusy?'DOWNLOADING…':'DOWNLOAD FILE'}</Text></Pressable></View><View style={s.sectionHead}><Text style={s.sectionTitle}>Saved files</Text><Text style={s.edit}>{downloads.length} FILES</Text></View>{downloads.length===0?<Text style={s.privateNotice}>No downloads yet. Paste a direct file link above, or download a file from a supported web page.</Text>:downloads.map(item=><View key={item.id} style={s.vaultEntry}><View style={{flex:1}}><Text style={s.tabTitle}>{item.name}</Text><Text style={s.sectionSub}>{item.size===undefined?'Saved file':(item.size/1024).toFixed(1)+' KB'} · {new Date(item.downloadedAt).toLocaleDateString()}</Text></View><View style={s.vaultActions}><Pressable onPress={()=>shareDownload(item)}><Text style={s.edit}>OPEN / SHARE</Text></Pressable><Pressable onPress={()=>removeDownload(item)}><Text style={s.close}>×</Text></Pressable></View></View>)}</ScrollView>}
"""
s=s[:pos]+downloadPage+s[pos:]
s=s.replace("vaultActions:{alignItems:'flex-end',gap:12},empty:", "vaultActions:{alignItems:'flex-end',gap:12},empty:")
p.write_text(s)
print('Download manager feature added.')
