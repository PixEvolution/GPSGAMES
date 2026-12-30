# Shared by check.py and make.py. Needs: pip install piper-tts sherpa-onnx numpy pyarrow, and ffmpeg.
# The voice packs are Piper models (https://huggingface.co/rhasspy/piper-voices). Only packs that allow use in a commercial game are on this list.
import json,glob,re,numpy as np
PACKS={'libritts':('en','LibriTTS-R, CC BY 4.0'),'vctk':('en','VCTK, CC BY 4.0'),'arctic':('en','CMU ARCTIC'),'aru':('en','ARU, CC BY 4.0'),
 'demls':('de','Multilingual LibriSpeech, CC BY 4.0'),'frmls':('fr','Multilingual LibriSpeech, CC BY 4.0'),'nlmls':('nl','Multilingual LibriSpeech, CC BY 4.0'),

 'it_IT-paola-medium':('it','paola, CC0'),'it_IT-serena-high':('it','serena, CC BY 4.0'),'pt_BR-cadu-medium':('pt','cadu, CC0'),'pt_BR-faber-medium':('pt','faber, CC0'),'pt_BR-jeff-medium':('pt','jeff, CC0'),'pt_BR-edresson-medium':('pt','edresson, CC BY 4.0'),
 'pl_PL-darkman-medium':('pl','darkman, CC0'),'pl_PL-gosia-medium':('pl','gosia, CC0'),'pl_PL-mc_speech-medium':('pl','mc_speech, CC0'),'de_DE-kerstin-medium':('de','kerstin, CC0'),'de_DE-thorsten-medium':('de','thorsten, CC0'),'fr_FR-gilles-medium':('fr','gilles, CC0'),'fr_FR-siwis-medium':('fr','siwis, CC BY 4.0'),
 'en_US-joe-medium':('en','joe, CC0'),'en_US-bryce-medium':('en','bryce, public domain'),'en_US-norman-medium':('en','norman, public domain'),'en_US-kristin-medium':('en','kristin, public domain'),'en_US-mike-medium':('en','mike, CC0'),'en_US-john-medium':('en','john, public domain'),'en_US-sam-medium':('en','sam, Apache 2.0'),'en_US-reza_ibrahim-medium':('en','reza_ibrahim, CC0'),
 'en_GB-northern_english_male-medium':('en','Northern English male, CC BY-SA 4.0'),'en_GB-alba-medium':('en','alba, CC BY 4.0'),'nl_NL-pim-medium':('nl','pim, CC0'),'nl_NL-ronnie-medium':('nl','ronnie, CC0'),'nl_NL-alex-medium':('nl','alex, CC0'),
 'es1':('es','Sharvard, CC BY 3.0'),'es2':('es','davefx, CC0'),'es3':('es','ald, Unlicense'),'es4':('es','claude, Apache 2.0'),'es5':('es','carlfm, public domain')}
ARCTIC={'awb':'M','rms':'M','slt':'F','ksp':'M','clb':'F','bdl':'M','jmk':'M'} # the seven speakers with a license
VF='225 228 229 230 231 233 234 236 238 239 240 244 248 249 250 253 257 261 262 264 265 266 267 268 269 276 277 280 282 283 288 293 294 295 297 299 300 301 303 305 306 307 308 310 312 313 314 317 318 323 329 330 333 335 336 339 340 341 343 351 361 362'.split()
def model(D,p):
    from piper import PiperVoice
    m=glob.glob(f'{D}/dl/{p}/*.onnx')[0]
    if p in('es2','es3'):
        import shutil,os
        if not os.path.exists(m+'.json'):shutil.copy(f'{D}/dl/es5/v.onnx.json',m+'.json')
    import onnxruntime as o
    v=PiperVoice.load(m);so=o.SessionOptions();so.intra_op_num_threads=1;so.inter_op_num_threads=1
    v.session=o.InferenceSession(m,sess_options=so,providers=['CPUExecutionProvider']);return v
def say(v,t,s,sp=1.0,n=.6):
    from piper import SynthesisConfig
    w=np.concatenate([c.audio_float_array for c in v.synthesize(t,SynthesisConfig(speaker_id=s,length_scale=sp,noise_scale=n))]);return w
def trim(w,sr,k=.012):
    f=int(sr*.01);e=np.sqrt(np.convolve(w*w,np.ones(f)/f,'same'));i=np.where(e>k*max(.2,e.max()*3))[0]
    return w[max(0,i[0]-int(sr*.03)):i[-1]+int(sr*.07)] if len(i) else w
def f0(w,sr):
    r=[];n=int(sr*.045);p=np.abs(w).max()
    for i in range(0,len(w)-2*n,int(sr*.012)):
        x=w[i:i+2*n]
        if np.sqrt((x**2).mean())<.12*p:continue
        x=x-x.mean();F=np.fft.rfft(x,8*n);a=np.fft.irfft(np.abs(F)**2)[:n];lo,hi=int(sr/400),int(sr/65);k=lo+a[lo:hi].argmax()
        if a[k]>.45*a[0]:r.append(sr/k)
    return float(np.median(r)) if len(r)>5 else 0
def speakers(D,p):
    j=json.load(open(glob.glob(f'{D}/dl/{p}/*.json')[0]));m=j.get('speaker_id_map') or {'0':0};return m

ONE={k:'F' if re.search('paola|serena|gosia|kerstin|siwis|kristin|alba',k) else 'M' for k in PACKS if '_' in k}
ONE.update(es2='M',es3='M',es4='?',es5='M')
