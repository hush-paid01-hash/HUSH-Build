from pathlib import Path
p=Path('/home/ubuntu/.exza-remote-connection/workspace/HUSH-Browser/App.tsx')
s=p.read_text()
needle=" const downloadFile = async (rawUrl:string) => {"
insert=""" const autofillScript = `(function(){if(window.__hushAutofillInstalled)return;window.__hushAutofillInstalled=true;function detect(){var forms=[].slice.call(document.forms);var form=forms.find(function(f){return f.querySelector('input[type=password]')});if(!form)return;var pass=form.querySelector('input[type=password]');var user=form.querySelector('input[autocomplete=username],input[type=email],input[name*=user i],input[name*=email i],input[type=text]');if(!pass||!window.ReactNativeWebView)return;var host=location.hostname;window.ReactNativeWebView.postMessage(JSON.stringify({type:'HUSH_LOGIN_FORM',host:host,hasUsername:!!user}));}detect();new MutationObserver(detect).observe(document.documentElement,{childList:true,subtree:true});})();true;`;
 const handleWebMessage = async (event:any) => {
  let msg:any; try {msg=JSON.parse(event.nativeEvent.data)} catch {return;}
  if (msg?.type!=='HUSH_LOGIN_FORM' || !msg.host || privateMode) return;
  const host=String(msg.host).toLowerCase().replace(/^www\\./,'');
  const matches=vault.filter(item=>item.site.toLowerCase().replace(/^https?:\\/\\//,'').replace(/^www\\./,'').split('/')[0]===host);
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
"""
if needle not in s: raise SystemExit('download insertion missing')
s=s.replace(needle,insert+needle)
s=s.replace("injectedJavaScriptBeforeContentLoaded={protectionEnabled?blockerScript:undefined} onShouldStartLoadWithRequest", "injectedJavaScriptBeforeContentLoaded={protectionEnabled?blockerScript:undefined} injectedJavaScript={autofillScript} onMessage={handleWebMessage} onShouldStartLoadWithRequest")
s=s.replace("Passwords are stored using the device secure storage, separately from browser history.", "Vault access requires Face ID, Touch ID or your device passcode. Passwords are stored in device secure storage.")
p.write_text(s)
print('Added opt-in saved-login detection and authenticated form autofill.')
