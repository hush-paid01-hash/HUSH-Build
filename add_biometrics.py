from pathlib import Path
import json
p=Path('/home/ubuntu/.exza-remote-connection/workspace/HUSH-Browser/App.tsx')
s=p.read_text()
s=s.replace("import * as SecureStore from 'expo-secure-store';", "import * as SecureStore from 'expo-secure-store';\nimport * as LocalAuthentication from 'expo-local-authentication';")
s=s.replace(" const [revealedPassword,setRevealedPassword] = useState('');", " const [revealedPassword,setRevealedPassword] = useState('');\n const [vaultUnlocked,setVaultUnlocked] = useState(false);")
s=s.replace(" const saveVaultEntry = async () => {", """ const authenticateVault = async (prompt='Unlock your HUSH password vault') => {
  try {
   const result=await LocalAuthentication.authenticateAsync({promptMessage:prompt,cancelLabel:'Cancel',fallbackLabel:'Use device passcode',disableDeviceFallback:false});
   if (result.success) { setVaultUnlocked(true); return true; }
   return false;
  } catch { Alert.alert('Authentication unavailable','Set up Face ID, Touch ID or a device passcode, then try again.'); return false; }
 };
 const openVault = async () => {
  const ok=await authenticateVault();
  if (ok) {setRevealedId('');setRevealedPassword('');setPage('VAULT');}
  else Alert.alert('Vault locked','Authentication is required to open your saved passwords.');
 };
 const saveVaultEntry = async () => {
  if (!(await authenticateVault('Confirm to save this password'))) return;
""")
s=s.replace(" const revealVaultPassword = async (item:VaultEntry) => {\n  if (revealedId===item.id)", " const revealVaultPassword = async (item:VaultEntry) => {\n  if (revealedId===item.id)")
s=s.replace("  try {const value=await SecureStore.getItemAsync('hush.vault.password.'+item.id);", "  if (!(await authenticateVault('Authenticate to reveal this password'))) return;\n  try {const value=await SecureStore.getItemAsync('hush.vault.password.'+item.id);")
s=s.replace("onPress:async()=>{await SecureStore.deleteItemAsync('hush.vault.password.'+item.id)", "onPress:async()=>{if (!(await authenticateVault('Authenticate to delete this login'))) return;await SecureStore.deleteItemAsync('hush.vault.password.'+item.id)")
s=s.replace("onPress={()=>{setPage('VAULT');setRevealedId('');setRevealedPassword('');}}", "onPress={openVault}")
s=s.replace("Passwords are stored using the device secure storage, separately from browser history.", "Vault access requires Face ID, Touch ID or your device passcode. Passwords are stored in device secure storage.")
p.write_text(s)
app=Path('/home/ubuntu/.exza-remote-connection/workspace/HUSH-Browser/app.json')
data=json.loads(app.read_text())
plugins=data['expo'].setdefault('plugins',[])
if not any((isinstance(x,list) and x[0]=='expo-local-authentication') or x=='expo-local-authentication' for x in plugins):
 plugins.append(['expo-local-authentication',{'faceIDPermission':'Allow HUSH to use Face ID to protect your saved passwords.'}])
app.write_text(json.dumps(data,indent=2)+'\n')
print('Biometric vault authentication added and Expo plugin configured.')
