# python check.py <folder with dl/ and meta/> <pack> <part> <parts> : every voice reads one sentence. Writes down what speech recognition hears and how high the voice is
import sys,json,os
from lib import *
import sherpa_onnx as so
D,p,i,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);L=PACKS[p][0]
T={'en':'Hey, are you here about the car? Take your time and look it over. It runs great.','de':'Hallo, kommst du wegen dem Auto? Schau es dir in Ruhe an. Es läuft sehr gut.','fr':'Bonjour, vous venez pour la voiture ? Prenez votre temps. Elle roule très bien.','nl':'Hallo, kom je voor de auto? Kijk rustig rond. Hij rijdt heel goed.','es':'Hola, ¿vienes por el coche? Míralo con calma. Funciona muy bien.','it':'Ciao, sei qui per la macchina? Guardala con calma. Va molto bene.','pt':'Oi, você veio ver o carro? Olhe com calma. Ele anda muito bem.','pl':'Cześć, przyszedłeś w sprawie samochodu? Obejrzyj go spokojnie. Jeździ bardzo dobrze.'}[L]
w=f'{D}/dl/whisper/base-';R=so.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=L,num_threads=1)
W=lambda t:re.sub(r'[^\w ]','',t.lower()).split()
def wer(a,b):
    d=list(range(len(b)+1))
    for x in a:
        q=[d[0]+1]
        for k,y in enumerate(b):q.append(min(d[k+1]+1,q[k]+1,d[k]+(x!=y)))
        d=q
    return d[-1]/len(a)
v=model(D,p);sr=v.config.sample_rate;O={}
for k,(name,s) in enumerate(sorted(speakers(D,p).items(),key=lambda x:x[1])):
    if k%n!=i or p=='arctic' and name not in ARCTIC:continue
    try:
        a=trim(say(v,T,s),sr);st=R.create_stream();st.accept_waveform(sr,a);R.decode_stream(st);h=st.result.text;O[name]={'s':s,'f0':round(f0(a,sr)),'d':round(len(a)/sr,2),'wer':round(wer(W(T),W(h)),2),'h':h.strip()}
    except Exception as e:O[name]={'s':s,'err':str(e)[:90]}
json.dump(O,open(f'{D}/chk-{p}-{i}.json','w'));print(p,i,len(O))
