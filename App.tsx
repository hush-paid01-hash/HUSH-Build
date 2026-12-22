import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import HushImage from './HushImage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import WebView from './HushWebView';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { supabase } from './lib/supabase';
import type { Session } from '@supabase/supabase-js';

const C = { bg:'#09090D', panel:'#15151F', line:'#292938', text:'#F5F3FF', muted:'#9291A6', violet:'#9B7BFF', cyan:'#73E0D0' };
const STORE = { theme:'hush.theme.v1', bookmarks:'hush.bookmarks.v1', history:'hush.history.v1', private:'hush.private.v1', protection:'hush.protection.v1', vaultIndex:'hush.vault.index.v1', downloads:'hush.downloads.v1', pageTextSize:'hush.pageTextSize.v1', tabs:'hush.tabs.v1' };
const shortcutImages:Record<string,any> = {Instagram:require('./assets/social/instagram.png'),YouTube:require('./assets/social/youtube.png'),TikTok:require('./assets/social/tiktok.png'),Facebook:require('./assets/social/facebook.png'),WhatsApp:require('./assets/social/whatsapp.png'),X:require('./assets/social/x.png'),Snapchat:require('./assets/social/snapchat.png'),Reddit:require('./assets/social/reddit.png'),LinkedIn:require('./assets/social/linkedin.png'),Telegram:require('./assets/social/telegram.png'),Pinterest:require('./assets/social/pinterest.png'),Threads:require('./assets/social/threads.png'),Discord:require('./assets/social/discord.png')};
const shortcuts = [
 {name:'HUSH Website',mark:'H',url:'https://paidhush.website',color:'#73E0D0'},
 {name:'Instagram',mark:'◎',url:'https://instagram.com',color:'#E58AB5'},
 {name:'YouTube',mark:'▶',url:'https://youtube.com',color:'#FF7777'},
 {name:'TikTok',mark:'♪',url:'https://tiktok.com',color:'#80DCD7'},
 {name:'Facebook',mark:'f',url:'https://facebook.com',color:'#83A9FF'},
 {name:'WhatsApp',mark:'◉',url:'https://web.whatsapp.com',color:'#55D98A'},
 {name:'X',mark:'𝕏',url:'https://x.com',color:'#FFFFFF'},
 {name:'Snapchat',mark:'👻',url:'https://snapchat.com',color:'#F4E85A'},
 {name:'Reddit',mark:'●',url:'https://reddit.com',color:'#FF805C'},
 {name:'LinkedIn',mark:'in',url:'https://linkedin.com',color:'#70B8FF'},
 {name:'Telegram',mark:'➤',url:'https://web.telegram.org',color:'#69C8F0'},
 {name:'Pinterest',mark:'P',url:'https://pinterest.com',color:'#FF6B83'},
 {name:'Threads',mark:'@',url:'https://threads.net',color:'#E7E7EF'},
 {name:'Discord',mark:'◒',url:'https://discord.com/app',color:'#9C9EFF'}
];
type Tab = {id:number;title:string;url:string};
type Entry = {title:string;url:string;visitedAt:number};
type VaultEntry = {id:string;site:string;username:string};
type DownloadEntry = {id:string;name:string;url:string;uri:string;size?:number;downloadedAt:number};

export default function App() {
 const web = useRef<any>(null);
 const [query,setQuery] = useState('');
 const [address,setAddress] = useState('');
 const [tabs,setTabs] = useState<Tab[]>([{id:1,title:'New tab',url:''}]);
 const [activeId,setActiveId] = useState(1);
 const [currentUrl,setCurrentUrl] = useState('');
 const [privateMode,setPrivateMode] = useState(false);
 const [protectionEnabled,setProtectionEnabled] = useState(true);
 const [blockedRequests,setBlockedRequests] = useState(0);
 const [cameraPermission,requestCameraPermission] = useCameraPermissions();
 const [qrLocked,setQrLocked] = useState(false);
 const [page,setPage] = useState('HOME');
 const [canBack,setCanBack] = useState(false);
 const [canForward,setCanForward] = useState(false);
 const [bookmarks,setBookmarks] = useState<Entry[]>([]);
 const [history,setHistory] = useState<Entry[]>([]);
 const [savedView,setSavedView] = useState<'BOOKMARKS'|'HISTORY'>('BOOKMARKS');
 const [ready,setReady] = useState(false);
 const [vault,setVault] = useState<VaultEntry[]>([]);
 const [vaultSite,setVaultSite] = useState('');
 const [vaultUsername,setVaultUsername] = useState('');
 const [vaultPassword,setVaultPassword] = useState('');
 const [revealedId,setRevealedId] = useState('');
 const [revealedPassword,setRevealedPassword] = useState('');
 const [vaultUnlocked,setVaultUnlocked] = useState(false);
 const [downloads,setDownloads] = useState<DownloadEntry[]>([]);
 const [downloadUrl,setDownloadUrl] = useState('');
 const [downloadBusy,setDownloadBusy] = useState(false);
 const [findOpen,setFindOpen] = useState(false);
 const [findText,setFindText] = useState('');
 const [findCount,setFindCount] = useState(0);
 const [findIndex,setFindIndex] = useState(0);
 const [pageTextSize,setPageTextSize] = useState(100);
 const [fullScreen,setFullScreen] = useState(false);
 const [themeMode,setThemeMode] = useState<'dark'|'light'>('dark');
 const [session,setSession] = useState<Session|null>(null);
 const [accountEmail,setAccountEmail] = useState('');
 const [accountPassword,setAccountPassword] = useState('');
 const [accountBusy,setAccountBusy] = useState(false);
 const [accountMode,setAccountMode] = useState<'signin'|'signup'>('signin');
 const [cloudReady,setCloudReady] = useState(false);
 const [cloudStatus,setCloudStatus] = useState('Sign in to back up your browser data');
 const lightTheme = themeMode==='light';

 useEffect(() => {
  (async () => {
   try {
    const [b,h,p,v,d,a,z,t,th] = await Promise.all([AsyncStorage.getItem(STORE.bookmarks),AsyncStorage.getItem(STORE.history),AsyncStorage.getItem(STORE.private),AsyncStorage.getItem(STORE.vaultIndex),AsyncStorage.getItem(STORE.downloads),AsyncStorage.getItem(STORE.protection),AsyncStorage.getItem(STORE.pageTextSize),AsyncStorage.getItem(STORE.tabs),AsyncStorage.getItem(STORE.theme)]);
    if (b) setBookmarks(JSON.parse(b));
    if (h) setHistory(JSON.parse(h));
    if (p) setPrivateMode(p === 'true');
    if (v) setVault(JSON.parse(v));
    if (d) setDownloads(JSON.parse(d));
    if (a !== null) setProtectionEnabled(a === 'true');
    if (th==='light'||th==='dark') setThemeMode(th);
    if (z) setPageTextSize(Math.max(80,Math.min(160,Number(z)||100)));
    if (t) {const saved=JSON.parse(t);if(Array.isArray(saved.tabs)&&saved.tabs.length){const clean=saved.tabs.filter((x:any)=>x&&typeof x.id==='number'&&typeof x.url==='string'&&typeof x.title==='string').slice(0,20);if(clean.length){setTabs(clean);const active=clean.find((x:Tab)=>x.id===saved.activeId)||clean[0];setActiveId(active.id);setCurrentUrl(active.url);setAddress(active.url);setPage(active.url?'BROWSER':'HOME');}}}
   } catch { Alert.alert('Storage unavailable','HUSH could not load saved browser data on this device.'); }
   setReady(true);
  })();
 },[]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.bookmarks,JSON.stringify(bookmarks)).catch(()=>{}); },[bookmarks,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.history,JSON.stringify(history)).catch(()=>{}); },[history,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.private,String(privateMode)).catch(()=>{}); },[privateMode,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.vaultIndex,JSON.stringify(vault)).catch(()=>{}); },[vault,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.downloads,JSON.stringify(downloads)).catch(()=>{}); },[downloads,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.protection,String(protectionEnabled)).catch(()=>{}); },[protectionEnabled,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.pageTextSize,String(pageTextSize)).catch(()=>{}); },[pageTextSize,ready]);
 useEffect(() => { if (ready) AsyncStorage.setItem(STORE.theme,themeMode).catch(()=>{}); },[themeMode,ready]);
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

 useEffect(() => { if (ready) {if(privateMode) AsyncStorage.removeItem(STORE.tabs).catch(()=>{});else AsyncStorage.setItem(STORE.tabs,JSON.stringify({tabs:tabs.slice(0,20),activeId})).catch(()=>{});} },[tabs,activeId,privateMode,ready]);
 const authenticateVault = async (prompt='Unlock your HUSH password vault') => {
  try {
   const result=await LocalAuthentication.authenticateAsync({promptMessage:prompt,cancelLabel:'Cancel',fallbackLabel:'Use device passcode',disableDeviceFallback:false});
   if (result.success) { setVaultUnlocked(true); return true; }
   return false;
  } catch { Alert.alert('Authentication unavailable','Set up Face ID, Touch ID or a device passcode, then try again.'); return false; }
 };
 const openVault = async () => {
  if (Platform.OS==='web') { window.alert('The password vault requires the native HUSH iPhone app for Face ID and iOS secure storage.'); return; }
  const ok=await authenticateVault();
  if (ok) {setRevealedId('');setRevealedPassword('');setPage('VAULT');}
  else Alert.alert('Vault locked','Authentication is required to open your saved passwords.');
 };
 const saveVaultEntry = async () => {
  if (Platform.OS==='web') { window.alert('The password vault is available in the native HUSH iPhone app only. This web version will not store passwords because it cannot provide iOS secure storage or Face ID protection.'); return; }
  if (!(await authenticateVault('Confirm to save this password'))) return;

  const site=vaultSite.trim(), username=vaultUsername.trim();
  if (!site || !username || !vaultPassword) { Alert.alert('Missing details','Enter a website, username and password.'); return; }
  const id=String(Date.now());
  try { await SecureStore.setItemAsync('hush.vault.password.'+id,vaultPassword); setVault(old=>[{id,site,username},...old]); setVaultSite('');setVaultUsername('');setVaultPassword('');Alert.alert('Saved securely','Password saved in this device secure storage.'); }
  catch { Alert.alert('Could not save','Secure storage is unavailable on this device.'); }
 };
 const revealVaultPassword = async (item:VaultEntry) => {
  if (Platform.OS==='web') { window.alert('Password reveal requires the native HUSH iPhone app with device authentication.'); return; }
  if (revealedId===item.id) {setRevealedId('');setRevealedPassword('');return;}
  if (!(await authenticateVault('Authenticate to reveal this password'))) return;
  try {const value=await SecureStore.getItemAsync('hush.vault.password.'+item.id);setRevealedId(item.id);setRevealedPassword(value||'');}
  catch {Alert.alert('Unavailable','Could not access this saved password.');}
 };
 const autofillScript = `(function(){if(window.__hushAutofillInstalled)return;window.__hushAutofillInstalled=true;function detect(){var forms=[].slice.call(document.forms);var form=forms.find(function(f){return f.querySelector('input[type=password]')});if(!form)return;var pass=form.querySelector('input[type=password]');var user=form.querySelector('input[autocomplete=username],input[type=email],input[name*=user i],input[name*=email i],input[type=text]');if(!pass||!window.ReactNativeWebView)return;var host=location.hostname;window.ReactNativeWebView.postMessage(JSON.stringify({type:'HUSH_LOGIN_FORM',host:host,hasUsername:!!user}));}detect();new MutationObserver(detect).observe(document.documentElement,{childList:true,subtree:true});})();true;`;
 const pageTextScript = `(function(){var size=${pageTextSize};var apply=function(){if(document.documentElement){document.documentElement.style.webkitTextSizeAdjust=size+'%';document.documentElement.style.textSizeAdjust=size+'%';}};apply();if(!window.__hushTextObserver){window.__hushTextObserver=new MutationObserver(apply);window.__hushTextObserver.observe(document.documentElement,{childList:true,subtree:true});}})();true;`;
 const changePageText = (delta:number) => {setPageTextSize(v=>{const next=Math.max(80,Math.min(160,v+delta));web.current?.injectJavaScript(`(function(){var n=${next}+'%';document.documentElement.style.webkitTextSizeAdjust=n;document.documentElement.style.textSizeAdjust=n;})();true;`);return next;});};
 const handleWebMessage = async (event:any) => {
  let msg:any; try {msg=JSON.parse(event.nativeEvent.data)} catch {return;}
  if (msg?.type==='HUSH_FIND_COUNT') {setFindCount(Number(msg.count)||0);setFindIndex(Number(msg.index)||0);return;}
  if (msg?.type==='HUSH_BLOCKED') {setBlockedRequests(v=>v+1);return;}
  if (msg?.type!=='HUSH_LOGIN_FORM' || !msg.host || privateMode) return;
  const host=String(msg.host).toLowerCase().replace(/^www\./,'');
  const matches=vault.filter(item=>item.site.toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0]===host);
  if (!matches.length) return;
  Alert.alert('HUSH Password Autofill','Saved login found for '+host+'. Choose a login to fill it.',[
   {text:'Not now',style:'cancel'},
   ...matches.slice(0,3).map(item=>({text:item.username,onPress:async()=>{
    if (!(await authenticateVault('Authenticate to autofill your password'))) return;
    try {
     const password=await SecureStore.getItemAsync('hush.vault.password.'+item.id);
     if (!password) {Alert.alert('Password unavailable','This saved password could not be read.');return;}
     const payload=JSON.stringify({username:item.username,password});
     web.current?.injectJavaScript(`(function(){var d=${payload};var p=document.querySelector('input[type=password]');var u=document.querySelector('input[autocomplete=username],input[type=email],input[name*=user i],input[name*=email i],input[type=text]');function set(el,v){if(!el)return;var proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;var desc=Object.getOwnPropertyDescriptor(proto,'value');if(desc&&desc.set)desc.set.call(el,v);else el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}if(u)set(u,d.username);set(p,d.password);})();true;`);
    } catch {Alert.alert('Autofill failed','Could not retrieve the saved login.');}
   }}))
  ]);
 };
 const downloadFile = async (rawUrl:string) => {
  const url=rawUrl.trim();
  if (Platform.OS==='web') { if (!/^https?:\/\//i.test(url)) { window.alert('Enter a complete http or https download link.'); return; } window.open(url,'_blank','noopener,noreferrer'); setDownloadUrl(''); window.alert('The file link opened in Safari. Use Safari download controls to save it.'); return; }
  if (!/^https?:\/\//i.test(url)) { Alert.alert('Invalid download URL','Use a complete http or https link.'); return; }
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
 const deleteVaultEntry = (item:VaultEntry) => Alert.alert('Delete saved login?','Remove the password for '+item.site+'?',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:async()=>{if (!(await authenticateVault('Authenticate to delete this login'))) return;await SecureStore.deleteItemAsync('hush.vault.password.'+item.id).catch(()=>{});setVault(old=>old.filter(x=>x.id!==item.id));if(revealedId===item.id){setRevealedId('');setRevealedPassword('');}}}]);


 const blockedHost = (raw:string) => {
  try {
   const host=new URL(raw).hostname.toLowerCase().replace(/^www\./,'');
   const blocked=['doubleclick.net','googlesyndication.com','googleadservices.com','adservice.google.com','adnxs.com','taboola.com','outbrain.com','scorecardresearch.com','zedo.com','adform.net','amazon-adsystem.com','criteo.com','hotjar.com','segment.io','mixpanel.com','connect.facebook.net'];
   return blocked.some(domain=>host===domain||host.endsWith('.'+domain));
  } catch { return false; }
 };
 const requestAllowed = (request:any) => !protectionEnabled || !blockedHost(request.url||'');
 const blockerScript = `(function(){if(window.__hushFilterInstalled)return;window.__hushFilterInstalled=true;var domains=['doubleclick.net','googlesyndication.com','googleadservices.com','adservice.google.com','adnxs.com','taboola.com','outbrain.com','scorecardresearch.com','zedo.com','adform.net','amazon-adsystem.com','criteo.com','hotjar.com','segment.io','mixpanel.com','connect.facebook.net'];function blocked(u){try{var h=new URL(u,location.href).hostname.toLowerCase().replace(/^www\./,'');var hit=domains.some(function(d){return h===d||h.endsWith('.'+d)});if(hit&&window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:'HUSH_BLOCKED'}))}return hit}catch(e){return false}}var f=window.fetch;window.fetch=function(input,init){var u=typeof input==='string'?input:input&&input.url;if(blocked(u)){return Promise.resolve(new Response('',{status:204,statusText:'Blocked by HUSH'}))}return f.apply(this,arguments)};var x=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){if(blocked(u)){this.__hushBlocked=true}return x.apply(this,arguments)};var send=XMLHttpRequest.prototype.send;XMLHttpRequest.prototype.send=function(){if(this.__hushBlocked){try{this.abort()}catch(e){};return}return send.apply(this,arguments)};if(navigator.sendBeacon){var b=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(u,d){return blocked(u)?true:b(u,d)}}function clean(root){if(!root||!root.querySelectorAll)return;root.querySelectorAll('iframe,script,img,source').forEach(function(el){var u=el.src||el.getAttribute('src')||'';if(u&&blocked(u))el.remove()});root.querySelectorAll('[id],[class]').forEach(function(el){var t=((el.id||'')+' '+(typeof el.className==='string'?el.className:'')).toLowerCase();if(/(^|[ _-])(advertisement|ad-slot|adsbygoogle|sponsored-content|taboola|outbrain)([ _-]|$)/.test(t))el.remove()})}clean(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(clean)})}).observe(document.documentElement,{childList:true,subtree:true});})();true;`;

 const openQrScanner = async () => {
  setQrLocked(false);
  if (!cameraPermission?.granted) { const result=await requestCameraPermission(); if(!result.granted){Alert.alert('Camera permission needed','Allow camera access in iPhone Settings to scan QR codes.');return;} }
  setPage('QR');
 };
 const handleQrScan = (result:{data:string}) => {
  if(qrLocked)return;
  setQrLocked(true);
  const value=String(result.data||'').trim();
  if(/^https?:\/\//i.test(value)){
   Alert.alert('QR code detected','Open this link in HUSH?\n\n'+value,[{text:'Cancel',style:'cancel',onPress:()=>setQrLocked(false)},{text:'Open link',onPress:()=>navigate(value)}]);
  } else {
   Alert.alert('QR code detected','This QR code is not a web link. HUSH only opens http and https links for safety.\n\n'+value.slice(0,500),[{text:'OK',onPress:()=>setQrLocked(false)}]);
  }
 };
 const navigate = (value:string) => {
  const input = value.trim();
  if (!input) return;
  const isUrl = input.includes(".") && !input.includes(" ");
  const url = isUrl ? (input.startsWith('http') ? input : 'https://'+input) : 'https://www.google.com/search?q='+encodeURIComponent(input);
  const title = isUrl ? input : input;
  setCurrentUrl(url); setAddress(url);
  setTabs(old => old.some(t=>t.id===activeId) ? old.map(t=>t.id===activeId?{...t,title,url}:t) : [...old,{id:activeId,title,url}]);
  if (!privateMode) setHistory(old => [{title,url,visitedAt:Date.now()},...old.filter(x=>x.url!==url)].slice(0,100));
  setQuery('');
  if (Platform.OS === 'web') {
   // Social platforms commonly refuse iframe embedding (X-Frame-Options/CSP).
   // Open the destination in a real Safari tab and keep the HUSH PWA available.
   window.open(url, '_blank', 'noopener,noreferrer');
   setPage('HOME');
   return;
  }
  setPage('BROWSER');
 };
 const updatePage = (state:any) => {
  setCanBack(state.canGoBack); setCanForward(state.canGoForward);
  setAddress(state.url); setCurrentUrl(state.url);
  setTabs(old=>old.map(t=>t.id===activeId?{...t,url:state.url,title:state.title||t.title}:t));
  if (!privateMode && state.url && state.url !== 'about:blank') {
   setHistory(old=>[{title:state.title||state.url,url:state.url,visitedAt:Date.now()},...old.filter(x=>x.url!==state.url)].slice(0,100));
  }
 };
 const newTab = () => { const id=Date.now(); setTabs(old=>{if(old.length>=20){Alert.alert('Tab limit reached','Close a tab before opening another. HUSH supports up to 20 tabs.');return old;}return [...old,{id,title:'New tab',url:''}];});setActiveId(id);setCurrentUrl('');setAddress('');setCanBack(false);setCanForward(false);setPage('HOME'); };
 const selectTab = (tab:Tab) => { setActiveId(tab.id);setCurrentUrl(tab.url);setAddress(tab.url);setCanBack(false);setCanForward(false);if(Platform.OS==='web'&&tab.url){window.open(tab.url,'_blank','noopener,noreferrer');setPage('HOME');}else setPage(tab.url?'BROWSER':'HOME'); };
 const closeTab = (id:number) => {
  const remaining=tabs.filter(t=>t.id!==id);
  if (!remaining.length) { const fresh={id:Date.now(),title:'New tab',url:''};setTabs([fresh]);setActiveId(fresh.id);setCurrentUrl('');setAddress('');setPage('HOME');return; }
  setTabs(remaining); if(activeId===id) selectTab(remaining[remaining.length-1]);
 };
 const runFind = (term:string, direction=0) => {
  const needle=term.trim();
  if (!needle) {setFindCount(0);setFindIndex(0);web.current?.injectJavaScript("window.__hushFindMatches=[];true;");return;}
  const payload=JSON.stringify(needle);
  const step=direction;
  web.current?.injectJavaScript(`(function(){var q=${payload};var old=document.querySelectorAll('span[data-hush-find="1"]');old.forEach(function(el){el.replaceWith(document.createTextNode(el.textContent||''))});var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;var p=n.parentElement;if(!p||p.closest('script,style,noscript,textarea,input,select,option,[contenteditable="true"]'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT;}});var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);var matches=[];nodes.forEach(function(n){var text=n.nodeValue;var lower=text.toLocaleLowerCase(),term=q.toLocaleLowerCase(),at=0,parts=[];while((at=lower.indexOf(term,at))!==-1){parts.push([at,at+q.length]);at+=q.length;}if(!parts.length)return;var frag=document.createDocumentFragment(),pos=0;parts.forEach(function(a){if(a[0]>pos)frag.appendChild(document.createTextNode(text.slice(pos,a[0])));var mark=document.createElement('span');mark.setAttribute('data-hush-find','1');mark.style.cssText='background:#FFD65A;color:#17120A;border-radius:2px;padding:1px 0';mark.textContent=text.slice(a[0],a[1]);frag.appendChild(mark);matches.push(mark);pos=a[1];});if(pos<text.length)frag.appendChild(document.createTextNode(text.slice(pos)));n.parentNode.replaceChild(frag,n);});window.__hushFindMatches=matches;window.__hushFindIndex=${step===0?0:'(window.__hushFindIndex||0)'};if(matches.length){window.__hushFindIndex=${step===0?0:'(window.__hushFindIndex+'+step+'+matches.length)%matches.length'};var m=matches[window.__hushFindIndex];m.style.background='#FF9F43';m.scrollIntoView({behavior:'smooth',block:'center'});}if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify({type:'HUSH_FIND_COUNT',count:matches.length,index:matches.length?window.__hushFindIndex+1:0}));})();true;`);
 };
 const moveFind = (direction:number) => {if(findText.trim()) runFind(findText,direction);};
 const closeFind = () => {setFindOpen(false);setFindText('');setFindCount(0);setFindIndex(0);web.current?.injectJavaScript("document.querySelectorAll('span[data-hush-find=\"1\"]').forEach(function(el){el.replaceWith(document.createTextNode(el.textContent||''))});true;");};
 const shareCurrentPage = async () => {
  if (!currentUrl) return;
  try {
   const title=tabs.find(t=>t.id===activeId)?.title||'Share from HUSH';
   if (Platform.OS==='web') { if (navigator.share) await navigator.share({title,text:currentUrl,url:currentUrl}); else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(currentUrl); window.alert('Page link copied.'); } else window.prompt('Copy this page link:',currentUrl); return; }
   await Share.share({message:currentUrl,url:currentUrl,title});
  } catch { Alert.alert('Share unavailable','HUSH could not open the share sheet.'); }
 };
 const isBookmarked = bookmarks.some(x=>x.url===currentUrl && !!currentUrl);
 const toggleBookmark = () => {
  if (!currentUrl) return;
  if (isBookmarked) setBookmarks(old=>old.filter(x=>x.url!==currentUrl));
  else setBookmarks(old=>[{title:tabs.find(t=>t.id===activeId)?.title||currentUrl,url:currentUrl,visitedAt:Date.now()},...old]);
 };
 const openEntry = (entry:Entry) => { if (Platform.OS === 'web') { navigate(entry.url); return; } const id=Date.now();setTabs(old=>old.length>=20?old.slice(1).concat({id,title:entry.title,url:entry.url}):[...old,{id,title:entry.title,url:entry.url}]);setActiveId(id);setCurrentUrl(entry.url);setAddress(entry.url);setPage('BROWSER'); };

 return <SafeAreaView style={[s.safe,{backgroundColor:lightTheme?'#F4F6FB':'#09090D'}]}>
  <StatusBar style="light" hidden={page==='BROWSER' && fullScreen}/>
  {page!=='BROWSER' && <View style={[s.header,{backgroundColor:lightTheme?'#FFFFFF':'#09090D',borderColor:lightTheme?'#E1E5EE':'#20202A'}]}>
   <Pressable onPress={()=>setPage('HOME')} style={[s.brandRow,{flex:1,minWidth:0,marginRight:8}]}><HushImage source={require('./assets/icon.png')} style={s.logo} resizeMode='cover'/><View><Text style={[s.brand,lightTheme&&{color:'#202535'}]}>HUSH<Text style={{color:C.violet}}>.</Text></Text><Text style={[s.tagline,lightTheme&&{color:'#687184'}]}>YOUR SPACE ON THE INTERNET</Text></View></Pressable>
   <Pressable onPress={()=>setThemeMode(v=>v==='dark'?'light':'dark')} style={[s.headerPill,{marginRight:6}]}><Text style={s.headerPillText}>{lightTheme?'☾':'☀'}</Text></Pressable><Pressable onPress={()=>setPrivateMode(v=>!v)} style={[s.headerPill,privateMode&&s.privateOn]}><Text style={s.headerPillText}>{privateMode?'PRIVATE ON':'PRIVATE'}</Text></Pressable>
  </View>}

  {page==='HOME' && <ScrollView style={{backgroundColor:lightTheme?'#F4F6FB':'#09090D'}} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
   <View style={s.hero}><Text style={s.eyebrow}>WELCOME TO HUSH BROWSER</Text><Text style={s.heroTitle}>Browse freely.</Text><Text style={s.heroSecond}>Stay in control.</Text><Text style={s.sub}>A smarter, calmer way to explore everything online.</Text><View style={s.heroDivider}/><Text style={s.hint}>YOUR SPACE. YOUR PACE. YOUR WEB.</Text></View>
   <View style={s.search}><Text style={s.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} onSubmitEditing={()=>navigate(query)} placeholder="Search or enter a website" placeholderTextColor={C.muted} style={s.input} returnKeyType="go" autoCapitalize="none" autoCorrect={false}/><Pressable onPress={()=>navigate(query)} style={s.go}><Text style={s.goText}>↗</Text></Pressable></View>
   <View style={s.sectionHead}><View><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Your corners</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>The places you visit most</Text></View><Text style={s.edit}>QUICK LINKS</Text></View>
   <View style={s.shortcuts}>{shortcuts.map(item=><Pressable key={item.name} onPress={()=>navigate(item.url)} style={s.shortcut}><View style={[s.shortcutIcon,{borderColor:item.color+'66'}]}>{shortcutImages[item.name]?<HushImage source={shortcutImages[item.name]} style={{width:48,height:48,borderRadius:17}} resizeMode='contain'/>:<HushImage source={require('./assets/icon.png')} style={{width:48,height:48,borderRadius:17}} resizeMode='contain'/>}</View><Text style={s.shortcutName}>{item.name}</Text></Pressable>)}</View>
   <View style={s.aiCard}><View style={s.aiRow}><View style={s.aiIcon}><Text style={{color:C.violet,fontSize:22}}>✳</Text></View><View style={{flex:1}}><Text style={s.aiLabel}>HUSH INTELLIGENCE</Text><Text style={s.aiTitle}>A little help goes a long way.</Text></View><Text style={{color:C.violet,fontSize:22}}>↗</Text></View><Text style={s.aiDesc}>Ask questions, understand pages and make the most of what you find online.</Text><Pressable onPress={()=>Alert.alert('HUSH AI','The AI assistant is planned for a later build stage.')} style={s.aiButton}><Text style={s.aiButtonText}>MEET YOUR AI ASSISTANT  →</Text></Pressable></View>
   <View style={s.sectionHead}><View><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Recently explored</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{privateMode?'Private activity is not saved':'Your recent browsing'}</Text></View><Pressable onPress={()=>{setSavedView('HISTORY');setPage('SAVED');}}><Text style={s.edit}>VIEW ALL</Text></Pressable></View>
   {privateMode?<Text style={s.privateNotice}>◉  Private mode is on. New activity is not added to history.</Text>:history.slice(0,4).map((item,i)=><Pressable key={item.url+i} onPress={()=>openEntry(item)}><Text style={s.recent}>↗     {item.title}</Text></Pressable>)}
   <Text style={s.footer}>HUSH BROWSER  ·  EXPLORE WITHOUT THE NOISE</Text>
  </ScrollView>}

  {page==='BROWSER' && <View style={[s.browser,{backgroundColor:lightTheme?'#F4F6FB':'#09090D'}]}>
   {!fullScreen && <View style={[s.chromeTop,lightTheme&&{backgroundColor:'#FFFFFF',borderColor:'#E1E5EE'}]}><View style={[s.chromeOmni,lightTheme&&{backgroundColor:'#EEF1F7'}]}><Text style={s.secureMark}>◈</Text><TextInput value={address} onChangeText={setAddress} onSubmitEditing={()=>navigate(address)} style={s.addressInput} placeholder="Search or type URL" placeholderTextColor="#9B9BA6" autoCapitalize="none" autoCorrect={false} returnKeyType="go" selectTextOnFocus/><Pressable onPress={toggleBookmark}><Text style={s.chromeAction}>{isBookmarked?'★':'☆'}</Text></Pressable></View><Pressable onPress={()=>Alert.alert('HUSH browser menu','Choose a browser action',[{text:'New tab',onPress:newTab},{text:'Find on page',onPress:()=>{setFindOpen(true);setFindText('');setFindCount(0);}},{text:'Share page',onPress:shareCurrentPage},{text:fullScreen?'Exit full screen':'Full screen',onPress:()=>setFullScreen(v=>!v)},{text:'Reload',onPress:()=>web.current?.reload()},{text:'Downloads',onPress:()=>setPage('DOWNLOADS')},{text:'Cancel',style:'cancel'}])}><Text style={s.chromeMenu}>⋮</Text></Pressable></View>}
   {!fullScreen && findOpen&&<View style={s.findBar}><TextInput value={findText} onChangeText={v=>{setFindText(v);runFind(v);}} placeholder="Find on this page" placeholderTextColor={C.muted} style={s.findInput} autoCapitalize="none" autoCorrect={false} returnKeyType="search"/><Text style={s.findCount}>{findCount?findIndex+'/'+findCount:'0 matches'}</Text><Pressable onPress={()=>moveFind(-1)}><Text style={s.findAction}>↑</Text></Pressable><Pressable onPress={()=>moveFind(1)}><Text style={s.findAction}>↓</Text></Pressable><Pressable onPress={closeFind}><Text style={s.findAction}>×</Text></Pressable></View>}
   {currentUrl?<WebView key={activeId} ref={web} source={{uri:currentUrl}} style={s.webview} incognito={privateMode} cacheEnabled={!privateMode} sharedCookiesEnabled={!privateMode} javaScriptEnabled domStorageEnabled injectedJavaScriptBeforeContentLoaded={protectionEnabled?blockerScript:undefined} injectedJavaScript={autofillScript+pageTextScript} onMessage={handleWebMessage} onShouldStartLoadWithRequest={requestAllowed} onNavigationStateChange={updatePage} onFileDownload={({nativeEvent})=>downloadFile(nativeEvent.downloadUrl)} onError={()=>Alert.alert('Page error','This page could not be loaded. Check your connection.')}/>:<View style={s.empty}><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>A fresh page</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Enter a website or search above.</Text></View>}
   {fullScreen && <Pressable onPress={()=>setFullScreen(false)} style={s.fullScreenExit}><Text style={s.fullScreenExitText}>×  EXIT FULL SCREEN</Text></Pressable>}
   {!fullScreen && <View style={[s.browserTools,lightTheme&&{backgroundColor:'#FFFFFF',borderColor:'#E1E5EE'}]}><Pressable onPress={()=>web.current?.goBack()} disabled={!canBack}><Text style={[s.chromeBottomIcon,!canBack&&s.disabled]}>‹</Text></Pressable><Pressable onPress={()=>web.current?.goForward()} disabled={!canForward}><Text style={[s.chromeBottomIcon,!canForward&&s.disabled]}>›</Text></Pressable><Pressable onPress={()=>setPage('HOME')}><Text style={s.chromeBottomIcon}>⌂</Text></Pressable><Pressable onPress={()=>changePageText(-10)}><Text style={s.chromeZoom}>A−</Text></Pressable><Pressable onPress={()=>changePageText(10)}><Text style={s.chromeZoom}>A+</Text></Pressable><Pressable onPress={()=>setPage('TABS')}><Text style={s.chromeTabCount}>{tabs.length}</Text></Pressable><Pressable onPress={()=>setFullScreen(true)}><Text style={s.chromeBottomIcon}>⛶</Text></Pressable></View>}
  </View>}

  {page==='TABS' && <ScrollView style={{backgroundColor:lightTheme?'#F4F6FB':'#09090D'}} contentContainerStyle={s.body}><View style={s.sectionHead}><View><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Your tabs</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{tabs.length} open</Text></View><Pressable onPress={newTab}><Text style={s.edit}>＋ NEW TAB</Text></Pressable></View>{tabs.map(tab=><View key={tab.id} style={[s.tabRow,activeId===tab.id&&s.tabActive]}><Pressable onPress={()=>selectTab(tab)} style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>{tab.title}</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{tab.url||'A fresh page, ready when you are'}</Text></Pressable><Pressable onPress={()=>closeTab(tab.id)}><Text style={s.close}>×</Text></Pressable></View>)}</ScrollView>}

  {page==='SAVED' && <View style={{flex:1,backgroundColor:lightTheme?'#F4F6FB':'#09090D'}}><View style={[s.savedSwitch,lightTheme&&{borderColor:'#DDE2EC'}]}><Pressable onPress={()=>setSavedView('BOOKMARKS')} style={[s.savedTab,savedView==='BOOKMARKS'&&s.savedSelected]}><Text style={s.savedText}>BOOKMARKS ({bookmarks.length})</Text></Pressable><Pressable onPress={()=>setSavedView('HISTORY')} style={[s.savedTab,savedView==='HISTORY'&&s.savedSelected]}><Text style={s.savedText}>HISTORY ({history.length})</Text></Pressable></View><ScrollView contentContainerStyle={s.body}>{savedView==='BOOKMARKS'?(bookmarks.length?bookmarks.map((item,i)=><View key={item.url+i} style={s.entryRow}><Pressable onPress={()=>openEntry(item)} style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>{item.title}</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{item.url}</Text></Pressable><Pressable onPress={()=>setBookmarks(old=>old.filter(x=>x.url!==item.url))}><Text style={s.close}>×</Text></Pressable></View>):<Text style={[s.privateNotice,lightTheme&&{backgroundColor:'#EAE5FF',color:'#514477'}]}>No bookmarks yet. Save a page using the star in the browser.</Text>):<><View style={s.sectionHead}><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Browsing history</Text><Pressable onPress={()=>Alert.alert('Clear history','Remove all saved browsing history?', [{text:'Cancel',style:'cancel'},{text:'Clear',style:'destructive',onPress:()=>setHistory([])}])}><Text style={s.edit}>CLEAR</Text></Pressable></View>{history.length?history.map((item,i)=><Pressable key={item.url+i} onPress={()=>openEntry(item)} style={s.entryRow}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>{item.title}</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{item.url}</Text></View><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{new Date(item.visitedAt).toLocaleDateString()}</Text></Pressable>):<Text style={[s.privateNotice,lightTheme&&{backgroundColor:'#EAE5FF',color:'#514477'}]}>No browsing history yet.</Text>}</>}</ScrollView></View>}

  {page==='YOU' && <ScrollView style={{backgroundColor:lightTheme?'#F4F6FB':'#09090D'}} contentContainerStyle={s.body}><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Your HUSH</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Privacy and browser preferences</Text><Pressable onPress={openQrScanner} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>QR code scanner</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Scan and safely open website links</Text></View><Text style={s.edit}>SCAN  →</Text></Pressable><Pressable onPress={()=>setPage('ACCOUNT')} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>HUSH account & cloud sync</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{session?.user?.email||'Sign in to keep your account and browser data'}</Text></View><Text style={s.edit}>{session?'ACCOUNT':'SIGN IN →'}</Text></Pressable><View style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Appearance</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Choose your browser theme</Text></View><Pressable onPress={()=>setThemeMode(v=>v==='dark'?'light':'dark')}><Text style={s.edit}>{lightTheme?'LIGHT ☀':'DARK ☾'}</Text></Pressable></View><View style={s.setting}><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Private browsing</Text><Pressable onPress={()=>setPrivateMode(v=>!v)}><Text style={s.edit}>{privateMode?'ON':'OFF'}</Text></Pressable></View><Pressable onPress={openVault} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Password vault</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{vault.length} saved logins · device-secured</Text></View><Text style={s.edit}>OPEN  →</Text></Pressable><View style={s.setting}><View style={{flex:1}}><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Ad & tracker protection</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{protectionEnabled?'Basic filter enabled':'Protection disabled'}</Text></View><Pressable onPress={()=>setProtectionEnabled(v=>!v)}><Text style={s.edit}>{protectionEnabled?'ON':'OFF'}</Text></Pressable></View><View style={{paddingVertical:13,paddingHorizontal:12,backgroundColor:lightTheme?'#E9ECF4':'#171421',borderRadius:12,marginTop:8,marginBottom:10}}><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Privacy protection activity</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{blockedRequests} known ad or tracker requests blocked this session</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'},{lineHeight:20,marginTop:6}]}>HUSH filters a built-in list of known advertising and analytics domains and removes some common ad elements. It cannot block every ad or tracker, and this counter resets when HUSH restarts.</Text></View><Pressable onPress={()=>setPage('VPN')} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>VPN connection</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>System VPN setup and status</Text></View><Text style={s.edit}>SET UP  →</Text></Pressable><View style={s.setting}><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>AI assistant</Text><Text style={s.coming}>NEXT BUILD</Text></View><Pressable onPress={()=>setPage('DOWNLOADS')} style={s.setting}><View><Text style={[s.settingName,lightTheme&&{color:'#202535'}]}>Downloads</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{downloads.length} files saved on this device</Text></View><Text style={s.edit}>OPEN  →</Text></Pressable></ScrollView>}
  {page==='ACCOUNT' && <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled"><Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable><Text style={[s.sectionTitle,{marginTop:20}]}>HUSH account</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Sign in once and your bookmarks, history, tabs and browser preferences can follow you to HUSH on another device.</Text>{session?.user?<><View style={s.vaultForm}><Text style={s.fieldLabel}>SIGNED IN AS</Text><Text style={[s.tabTitle,{marginTop:8}]}>{session.user.email}</Text><Text style={[s.sectionSub,{marginTop:12}]}>{cloudStatus}</Text><Text style={[s.sectionSub,{marginTop:8}]}>Your password vault stays encrypted in this device's secure storage and is not uploaded.</Text><Pressable onPress={signOutAccount} style={s.saveButton}><Text style={s.saveButtonText}>SIGN OUT</Text></Pressable></View></>:<View style={s.vaultForm}><Text style={s.fieldLabel}>EMAIL ADDRESS</Text><TextInput value={accountEmail} onChangeText={setAccountEmail} placeholder="you@example.com" placeholderTextColor={C.muted} autoCapitalize="none" keyboardType="email-address" style={s.vaultInput}/><Text style={s.fieldLabel}>PASSWORD</Text><TextInput value={accountPassword} onChangeText={setAccountPassword} placeholder="At least 8 characters" placeholderTextColor={C.muted} secureTextEntry style={s.vaultInput}/><Pressable disabled={accountBusy} onPress={submitAccount} style={[s.saveButton,accountBusy&&{opacity:0.5}]}><Text style={s.saveButtonText}>{accountBusy?'PLEASE WAIT…':accountMode==='signin'?'SIGN IN':'CREATE ACCOUNT'}</Text></Pressable><Pressable onPress={()=>setAccountMode(v=>v==='signin'?'signup':'signin')} style={{paddingVertical:17,alignItems:'center'}}><Text style={s.edit}>{accountMode==='signin'?'NEW TO HUSH? CREATE AN ACCOUNT':'ALREADY HAVE AN ACCOUNT? SIGN IN'}</Text></Pressable><Text style={[s.sectionSub,{lineHeight:21}]}>Email confirmation may be required before your first sign-in. Your existing local bookmarks and history are preserved during cloud setup.</Text></View>}</ScrollView>}
  {page==='QR' && <View style={{flex:1,backgroundColor:'#09090D',padding:18}}><Pressable onPress={()=>setPage('HOME')} style={{paddingVertical:12}}><Text style={s.edit}>‹  BACK</Text></Pressable><Text style={[s.sectionTitle,{color:'#F5F3FF',marginTop:8}]}>SCAN QR CODE</Text><Text style={{fontSize:14,color:'#9291A6',marginTop:6,marginBottom:18}}>Point your camera at a website QR code. HUSH will ask before opening the link.</Text><View style={{flex:1,borderRadius:22,overflow:'hidden',borderWidth:2,borderColor:'#9B7BFF',maxHeight:470}}><CameraView style={{flex:1}} facing='back' barcodeScannerSettings={{barcodeTypes:['qr']}} onBarcodeScanned={qrLocked?undefined:handleQrScan}/></View><Text style={{fontSize:13,color:'#9291A6',textAlign:'center',marginTop:16}}>Only secure or standard web links (HTTPS/HTTP) can be opened.</Text></View>}

  {page==='VPN' && <ScrollView contentContainerStyle={s.body}>
   <Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable>
   <Text style={[s.sectionTitle,{marginTop:20}]}>HUSH VPN</Text>
   <Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>HUSH works with the WireGuard VPN you already set up on your iPhone.</Text>
   <View style={[s.vaultForm,{borderColor:'#315D50'}]}>
    <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{width:10,height:10,borderRadius:5,backgroundColor:'#43C995'}}/><Text style={{fontSize:15,fontWeight:'900',color:'#65DDB0',letterSpacing:1}}>USE YOUR IPHONE VPN</Text></View>
    <Text style={{fontSize:22,fontWeight:'800',color:C.text,marginTop:14}}>WireGuard protects HUSH when connected</Text>
    <Text style={{fontSize:14,lineHeight:22,color:C.muted,marginTop:9}}>Your WireGuard profile runs at the iPhone system level. When its tunnel is ON, iOS routes HUSH and other apps through that VPN. HUSH does not need a separate tunnel.</Text>
   </View>
   <Text style={[s.sectionTitle,{marginTop:25}]}>Connect your existing WireGuard</Text>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>1. Open WireGuard on your iPhone</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Use the WireGuard app where we saved your existing VPN configuration.</Text></View></View>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>2. Turn your tunnel ON</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Wait until WireGuard shows the tunnel is active, then return to HUSH.</Text></View></View>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>3. Browse in HUSH</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Keep WireGuard connected while using HUSH. If you turn it off, HUSH no longer uses that VPN.</Text></View></View>
   <View style={[s.privateNotice,{marginTop:20}]}><Text style={{color:'#D5C8FF',fontSize:14,lineHeight:22}}>Important: this Expo Go version cannot read the iPhone's WireGuard connection status or control the tunnel. Check the WireGuard app itself to confirm it is ON. Built-in VPN controls inside HUSH require a separate native iOS build and Apple Network Extension approval.</Text></View>
  </ScrollView>}

  {page==='DOWNLOADS' && <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled"><Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable><Text style={[s.sectionTitle,{marginTop:20}]}>Downloads</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Files downloaded from links or supported web pages are saved inside HUSH on this device.</Text><View style={s.vaultForm}><Text style={s.fieldLabel}>DOWNLOAD LINK</Text><TextInput value={downloadUrl} onChangeText={setDownloadUrl} placeholder="https://example.com/file.pdf" placeholderTextColor={C.muted} autoCapitalize="none" autoCorrect={false} keyboardType="url" style={s.vaultInput}/><Pressable disabled={downloadBusy} onPress={()=>downloadFile(downloadUrl)} style={[s.saveButton,downloadBusy&&{opacity:0.5}]}><Text style={s.saveButtonText}>{downloadBusy?'DOWNLOADING…':'DOWNLOAD FILE'}</Text></Pressable></View><View style={s.sectionHead}><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Saved files</Text><Text style={s.edit}>{downloads.length} FILES</Text></View>{downloads.length===0?<Text style={s.privateNotice}>No downloads yet. Paste a direct file link above, or download a file from a supported web page.</Text>:downloads.map(item=><View key={item.id} style={s.vaultEntry}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>{item.name}</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{item.size===undefined?'Saved file':(item.size/1024).toFixed(1)+' KB'} · {new Date(item.downloadedAt).toLocaleDateString()}</Text></View><View style={s.vaultActions}><Pressable onPress={()=>shareDownload(item)}><Text style={s.edit}>OPEN / SHARE</Text></Pressable><Pressable onPress={()=>removeDownload(item)}><Text style={s.close}>×</Text></Pressable></View></View>)}</ScrollView>}
  {page==='VAULT' && <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled"><Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable><Text style={[s.sectionTitle,{marginTop:20}]}>Password vault</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>Vault access requires Face ID, Touch ID or your device passcode. Passwords are stored in device secure storage.</Text><View style={s.vaultForm}><Text style={s.fieldLabel}>WEBSITE OR APP</Text><TextInput value={vaultSite} onChangeText={setVaultSite} placeholder="example.com" placeholderTextColor={C.muted} autoCapitalize="none" style={s.vaultInput}/><Text style={s.fieldLabel}>USERNAME OR EMAIL</Text><TextInput value={vaultUsername} onChangeText={setVaultUsername} placeholder="you@example.com" placeholderTextColor={C.muted} autoCapitalize="none" style={s.vaultInput}/><Text style={s.fieldLabel}>PASSWORD</Text><TextInput value={vaultPassword} onChangeText={setVaultPassword} placeholder="Enter password" placeholderTextColor={C.muted} secureTextEntry style={s.vaultInput}/><Pressable onPress={saveVaultEntry} style={s.saveButton}><Text style={s.saveButtonText}>SAVE LOGIN SECURELY</Text></Pressable></View><View style={s.sectionHead}><Text style={[s.sectionTitle,lightTheme&&{color:'#202535'}]}>Saved logins</Text><Text style={s.edit}>{vault.length} TOTAL</Text></View>{vault.length===0?<Text style={s.privateNotice}>Your vault is empty. Add a login above to save it on this device.</Text>:vault.map(item=><View key={item.id} style={s.vaultEntry}><View style={{flex:1}}><Text style={[s.tabTitle,lightTheme&&{color:'#202535'}]}>{item.site}</Text><Text style={[s.sectionSub,lightTheme&&{color:'#687184'}]}>{item.username}</Text><Text style={s.vaultSecret}>{revealedId===item.id?revealedPassword:'••••••••••••'}</Text></View><View style={s.vaultActions}><Pressable onPress={()=>revealVaultPassword(item)}><Text style={s.edit}>{revealedId===item.id?'HIDE':'REVEAL'}</Text></Pressable><Pressable onPress={()=>deleteVaultEntry(item)}><Text style={s.close}>×</Text></Pressable></View></View>)}</ScrollView>}

  {page!=='BROWSER' && <View style={[s.nav,{backgroundColor:lightTheme?'#FFFFFF':'#101017',borderColor:lightTheme?'#DDE2EC':'#242330'}]}>{(['HOME','SAVED','TABS','YOU'] as const).map((item,i)=><Pressable key={item} onPress={()=>setPage(item)} style={[s.navItem,page===item&&{backgroundColor:lightTheme?'#F0ECFF':'#211A33',borderRadius:15}]}><Text style={[s.navIcon,{color:page===item?C.violet:(lightTheme?'#697386':'#9291A6')}]}>{['⌂','☆','▣','⚙'][i]}</Text><Text style={[s.navLabel,{color:page===item?C.violet:(lightTheme?'#586174':'#9291A6')}]}>{item==='YOU'?'SETTINGS':item}</Text>{item==='TABS'&&<Text style={[s.count,{color:lightTheme?'#FFFFFF':C.text}]}>{tabs.length}</Text>}</Pressable>)}</View>}
 </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},header:{minHeight:72,paddingVertical:9,paddingHorizontal:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderColor:'#20202A'},brandRow:{flexDirection:'row',alignItems:'center',gap:10},logo:{width:40,height:40,borderRadius:13,backgroundColor:C.violet,alignItems:'center',justifyContent:'center'},logoText:{fontSize:28,fontWeight:'900',color:C.bg,marginTop:-3},brand:{fontSize:16,fontWeight:'900',letterSpacing:3,color:C.text},tagline:{fontSize:8,letterSpacing:1.0,color:C.muted,marginTop:2},privatePill:{borderWidth:1,borderColor:C.line,borderRadius:20,paddingHorizontal:10,paddingVertical:8},headerPill:{minWidth:38,height:38,borderWidth:1,borderColor:C.line,borderRadius:20,paddingHorizontal:9,alignItems:'center',justifyContent:'center'},headerPillText:{fontSize:11,fontWeight:'900',letterSpacing:0.5,color:C.muted},privateOn:{borderColor:C.violet,backgroundColor:'#211A33'},privateText:{fontSize:15,fontWeight:'800',letterSpacing:1,color:C.muted},body:{paddingHorizontal:16,paddingTop:18,paddingBottom:28},hero:{paddingTop:24,paddingBottom:23,paddingHorizontal:19,backgroundColor:'#171426',borderRadius:27,borderWidth:1,borderColor:'#393050',marginTop:8,marginBottom:15},eyebrow:{fontSize:14,color:C.cyan,letterSpacing:1.3,fontWeight:'800',marginBottom:18},heroTitle:{fontSize:38,lineHeight:46,fontWeight:'800',letterSpacing:-1.5,color:C.text},heroSecond:{fontSize:38,lineHeight:46,fontWeight:'800',letterSpacing:-1.5,color:C.violet},sub:{fontSize:15,lineHeight:23,color:'#B5B1C5',marginTop:16,marginBottom:20},heroDivider:{height:1,backgroundColor:'#51436F',marginTop:1,marginBottom:18},search:{height:56,borderRadius:16,backgroundColor:'#191923',borderWidth:1,borderColor:'#44375F',flexDirection:'row',alignItems:'center',paddingHorizontal:13,gap:10},searchIcon:{fontSize:27,color:C.violet},input:{flex:1,color:C.text,fontSize:16},go:{width:34,height:34,borderRadius:11,backgroundColor:C.violet,alignItems:'center',justifyContent:'center'},goText:{fontSize:20,color:C.bg,fontWeight:'900'},hint:{fontSize:13,color:C.cyan,letterSpacing:0.9,fontWeight:'800',marginTop:1},sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:19,marginBottom:15},sectionTitle:{fontSize:19,fontWeight:'800',letterSpacing:-.4,color:C.text},sectionSub:{fontSize:14,color:C.muted,marginTop:4},edit:{fontSize:14,color:C.violet,fontWeight:'900',letterSpacing:1},shortcuts:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:16,marginBottom:20},shortcut:{alignItems:'center',width:'23%'},shortcutIcon:{width:48,height:48,borderRadius:19,backgroundColor:C.panel,borderWidth:1,alignItems:'center',justifyContent:'center'},shortcutName:{fontSize:12,color:'#C8C6D6',marginTop:8},aiCard:{backgroundColor:'#171421',borderWidth:1,borderColor:'#49396D',borderRadius:20,padding:17,marginBottom:22},aiRow:{flexDirection:'row',alignItems:'center',gap:11},aiIcon:{width:39,height:39,borderRadius:13,backgroundColor:'#30244B',alignItems:'center',justifyContent:'center'},aiLabel:{fontSize:15,color:C.violet,fontWeight:'900',letterSpacing:1.2},aiTitle:{fontSize:16,color:C.text,fontWeight:'700',marginTop:4},aiDesc:{fontSize:14,lineHeight:22,color:C.muted,marginTop:13},aiButton:{alignSelf:'flex-start',backgroundColor:'#2B2141',borderRadius:9,paddingHorizontal:12,paddingVertical:10,marginTop:14},aiButtonText:{fontSize:15,color:'#D5C8FF',fontWeight:'900',letterSpacing:1},recent:{paddingVertical:15,color:'#CBC9D7',fontSize:14,borderBottomWidth:1,borderColor:'#20202A'},footer:{fontSize:15,color:'#555466',letterSpacing:1.0,textAlign:'center',marginTop:28},nav:{height:82,backgroundColor:'#101017',borderTopWidth:1,borderColor:'#242330',flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingHorizontal:8,paddingTop:7,paddingBottom:8},navItem:{alignItems:'center',justifyContent:'center',flex:1,minWidth:0,height:62,gap:4,paddingHorizontal:5},navIcon:{fontSize:25,color:'#777589',lineHeight:29},navLabel:{fontSize:11,letterSpacing:0.6,fontWeight:'900',color:'#777589'},active:{color:C.violet},count:{position:'absolute',top:-6,right:2,fontSize:15,color:C.text,backgroundColor:'#49396D',overflow:'hidden',borderRadius:7,paddingHorizontal:4},tabRow:{flexDirection:'row',alignItems:'center',paddingVertical:15,paddingHorizontal:10,borderBottomWidth:1,borderColor:C.line},tabActive:{backgroundColor:'#171421',borderRadius:10},tabTitle:{fontSize:15,fontWeight:'700',color:C.text,marginBottom:4},close:{fontSize:24,color:C.muted,paddingHorizontal:8},setting:{minHeight:58,flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:C.line},settingName:{fontSize:15,color:C.text},coming:{fontSize:15,color:C.muted,letterSpacing:1},browser:{flex:1,backgroundColor:C.bg},chromeTop:{height:62,flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:10,backgroundColor:'#101017',borderBottomWidth:1,borderColor:C.line},chromeOmni:{height:42,flex:1,flexDirection:'row',alignItems:'center',backgroundColor:'#252530',borderRadius:24,paddingHorizontal:13,gap:8},secureMark:{fontSize:16,color:C.cyan},addressInput:{flex:1,color:C.text,fontSize:15,paddingVertical:7},chromeAction:{fontSize:21,color:C.violet,paddingHorizontal:3},chromeMenu:{fontSize:28,color:C.text,width:25,textAlign:'center'},webview:{flex:1,backgroundColor:'#fff'},browserTools:{height:58,backgroundColor:'#101017',borderTopWidth:1,borderColor:C.line,flexDirection:'row',alignItems:'center',justifyContent:'space-around'},chromeBottomIcon:{fontSize:27,color:C.text,paddingHorizontal:7},chromeZoom:{fontSize:14,fontWeight:'900',color:C.violet,paddingHorizontal:5},chromeTabCount:{fontSize:14,color:C.text,borderWidth:1,borderColor:C.muted,borderRadius:7,overflow:'hidden',minWidth:25,textAlign:'center',paddingVertical:2},findBar:{minHeight:54,backgroundColor:'#1B1B27',borderBottomWidth:1,borderColor:C.line,flexDirection:'row',alignItems:'center',paddingHorizontal:12,gap:10},findInput:{flex:1,minWidth:80,color:C.text,fontSize:16,backgroundColor:'#292938',borderRadius:9,paddingHorizontal:10,paddingVertical:8},findCount:{fontSize:13,color:C.muted,minWidth:55,textAlign:'center'},findAction:{fontSize:23,color:C.violet,fontWeight:'800',paddingHorizontal:3},disabled:{color:'#454454'},toolTabs:{fontSize:15,color:C.text,borderWidth:1,borderColor:C.violet,borderRadius:7,overflow:'hidden',paddingHorizontal:7,paddingVertical:3},privateNotice:{padding:14,backgroundColor:'#1B1730',borderRadius:12,color:'#CFC2FF',fontSize:14},savedSwitch:{height:55,flexDirection:'row',borderBottomWidth:1,borderColor:C.line},savedTab:{flex:1,alignItems:'center',justifyContent:'center'},savedSelected:{borderBottomWidth:2,borderColor:C.violet},savedText:{fontSize:14,color:C.text,fontWeight:'800',letterSpacing:1},entryRow:{flexDirection:'row',alignItems:'center',gap:12,paddingVertical:14,borderBottomWidth:1,borderColor:C.line},vaultForm:{backgroundColor:C.panel,borderWidth:1,borderColor:C.line,borderRadius:16,padding:15,marginTop:22},fieldLabel:{fontSize:15,color:C.violet,fontWeight:'900',letterSpacing:1.0,marginTop:10,marginBottom:7},vaultInput:{height:52,borderRadius:10,backgroundColor:'#20202B',color:C.text,paddingHorizontal:12,fontSize:15},saveButton:{height:54,backgroundColor:C.violet,borderRadius:11,alignItems:'center',justifyContent:'center',marginTop:17},saveButtonText:{fontSize:15,color:C.bg,fontWeight:'900',letterSpacing:1},vaultEntry:{flexDirection:'row',alignItems:'center',paddingVertical:15,borderBottomWidth:1,borderColor:C.line},vaultSecret:{fontSize:15,color:C.cyan,marginTop:8,letterSpacing:1},vaultActions:{alignItems:'flex-end',gap:12},fullScreenExit:{position:'absolute',top:12,right:12,zIndex:20,backgroundColor:'rgba(15,15,22,0.82)',borderWidth:1,borderColor:C.violet,borderRadius:18,paddingHorizontal:14,paddingVertical:10},fullScreenExitText:{color:'#FFFFFF',fontSize:12,fontWeight:'900',letterSpacing:1},empty:{flex:1,alignItems:"center",justifyContent:"center",padding:30}
});