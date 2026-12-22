p='App.tsx'
s=open(p,encoding='utf-8').read()
s=s.replace("Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View", "Alert, Pressable, SafeAreaView, ScrollView, Share, StyleSheet, Text, TextInput, View")
anchor=" const isBookmarked = bookmarks.some(x=>x.url===currentUrl && !!currentUrl);"
fn=""" const shareCurrentPage = async () => {
  if (!currentUrl) return;
  try {
   await Share.share({message:currentUrl,url:currentUrl,title:tabs.find(t=>t.id===activeId)?.title||'Share from HUSH'});
  } catch { Alert.alert('Share unavailable','HUSH could not open the share sheet.'); }
 };
"""
if 'const shareCurrentPage' not in s: s=s.replace(anchor,fn+anchor)
old="<Pressable onPress={toggleBookmark}><Text style={s.reload}>{isBookmarked?'★':'☆'}</Text></Pressable><Pressable onPress={()=>web.current?.reload()}>"
new="<Pressable onPress={shareCurrentPage}><Text style={s.reload}>↗</Text></Pressable><Pressable onPress={toggleBookmark}><Text style={s.reload}>{isBookmarked?'★':'☆'}</Text></Pressable><Pressable onPress={()=>web.current?.reload()}>"
if old not in s: print('address bar target not found')
else: s=s.replace(old,new)
open(p,'w',encoding='utf-8').write(s)
print('Added native share action to browser address bar.')
