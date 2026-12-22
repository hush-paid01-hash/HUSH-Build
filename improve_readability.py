p='App.tsx'
s=open(p,encoding='utf-8').read()
# Increase the app's small typography while preserving the HUSH layout and colors.
repls={
"fontSize:8":"fontSize:10",
"fontSize:9":"fontSize:11",
"fontSize:10":"fontSize:12",
"fontSize:11":"fontSize:14",
"fontSize:12":"fontSize:15",
"fontSize:13":"fontSize:16",
"fontSize:19":"fontSize:22",
"fontSize:7":"fontSize:9",
"lineHeight:18":"lineHeight:22",
"lineHeight:48":"lineHeight:52",
"height:52,flexDirection:'row'":"height:58,flexDirection:'row'",
"height:57,borderRadius:16":"height:62,borderRadius:16",
"height:46,borderRadius:10":"height:52,borderRadius:10",
"height:47,backgroundColor:C.violet":"height:54,backgroundColor:C.violet",
"height:70,backgroundColor:'#101017'":"height:76,backgroundColor:'#101017'",
"paddingHorizontal:21,paddingTop:24,paddingBottom:35":"paddingHorizontal:22,paddingTop:26,paddingBottom:40"
}
for a,b in repls.items(): s=s.replace(a,b)
# Make tiny uppercase helper labels readable and maintain contrast.
s=s.replace("letterSpacing:1.6","letterSpacing:1.2").replace("letterSpacing:1.3","letterSpacing:1.0").replace("letterSpacing:1.1","letterSpacing:0.8")
open(p,'w',encoding='utf-8').write(s)
print('Updated HUSH typography for larger, more readable text and roomier controls.')
