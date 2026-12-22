p='App.tsx'
s=open(p,encoding='utf-8').read()
s=s.replace("{['VPN connection','AI assistant'].map(item=><View key={item} style={s.setting}><Text style={s.settingName}>{item}</Text><Text style={s.coming}>NEXT BUILD</Text></View>)}", "<Pressable onPress={()=>setPage('VPN')} style={s.setting}><View><Text style={s.settingName}>VPN connection</Text><Text style={s.sectionSub}>System VPN setup and status</Text></View><Text style={s.edit}>SET UP  →</Text></Pressable><View style={s.setting}><Text style={s.settingName}>AI assistant</Text><Text style={s.coming}>NEXT BUILD</Text></View>")
needle="  {page==='DOWNLOADS' && <ScrollView"
vpn="""  {page==='VPN' && <ScrollView contentContainerStyle={s.body}>
   <Pressable onPress={()=>setPage('YOU')}><Text style={s.edit}>‹  SETTINGS</Text></Pressable>
   <Text style={[s.sectionTitle,{marginTop:20}]}>HUSH VPN</Text>
   <Text style={s.sectionSub}>A private connection needs a real VPN tunnel—not just a browser setting.</Text>
   <View style={[s.vaultForm,{borderColor:'#70434A'}]}>
    <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{width:10,height:10,borderRadius:5,backgroundColor:'#FF7777'}}/><Text style={{fontSize:12,fontWeight:'900',color:'#FF9999',letterSpacing:1}}>NOT CONNECTED</Text></View>
    <Text style={{fontSize:19,fontWeight:'800',color:C.text,marginTop:14}}>No VPN tunnel is active</Text>
    <Text style={{fontSize:11,lineHeight:18,color:C.muted,marginTop:9}}>HUSH currently does not route or encrypt your device traffic through a VPN. Your websites may still use HTTPS, but that is not a VPN connection.</Text>
   </View>
   <Text style={[s.sectionTitle,{marginTop:25}]}>What is required</Text>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={s.tabTitle}>1. VPN server</Text><Text style={s.sectionSub}>A working WireGuard or other VPN server endpoint and client configuration.</Text></View><Text style={s.coming}>REQUIRED</Text></View>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={s.tabTitle}>2. Native iOS VPN extension</Text><Text style={s.sectionSub}>Apple Network Extension entitlement, provisioning and a native tunnel provider. Expo Go cannot load this capability.</Text></View><Text style={s.coming}>REQUIRED</Text></View>
   <View style={s.vaultEntry}><View style={{flex:1}}><Text style={s.tabTitle}>3. Native app build</Text><Text style={s.sectionSub}>HUSH must be built and signed as an iOS app with the VPN capability enabled; this cannot be delivered by the current Expo Go preview.</Text></View><Text style={s.coming}>REQUIRED</Text></View>
   <View style={[s.privateNotice,{marginTop:20}]}><Text style={{color:'#D5C8FF',fontSize:11,lineHeight:18}}>HUSH will only show CONNECTED after the operating system confirms a real tunnel. A placeholder or browser-only filter will never be labelled a VPN.</Text></View>
  </ScrollView>}

"""
if "page==='VPN'" not in s: s=s.replace(needle,vpn+needle)
open(p,'w',encoding='utf-8').write(s)
print('VPN setup/status screen added.')
