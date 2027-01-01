# python pace.py <model folder> <repo>/voices/r : the co-driver of a race. One short recording for every call. Needs: pip install kokoro-onnx soundfile, and ffmpeg
import sys,os,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
dl,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);k=Kokoro(dl+'/kokoro-v1.0.onnx',dl+'/voices-v1.0.bin')
L={}
for d,n in(('l','left'),('r','right')):
    L.update({'easy-'+d:f'Easy {n}!','mid-'+d:f'{n.capitalize()} turn!','hard-'+d:f'Hard {n}!','pin-'+d:f'Hairpin {n}!','long-'+d:f'Long {n}!','into-'+d:f'Into {n}!'})
L.update({'last':'Final lap!','wrong':'Wrong way! Turn around!','go':'Go, go, go!','fin':'Finish line ahead!'})
for n,x in L.items():
    w,sr=k.create(x,voice='bm_fable',speed=1.12,lang='en-gb');i=np.flatnonzero(np.abs(w)>.012);w=w[max(0,i[0]-300):i[-1]+900];w=np.tanh(w/np.abs(w).max()*1.5)*.85
    sf.write('/tmp/_p.wav',w,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_p.wav','-af','highpass=f=220,lowpass=f=5200','-ac','1','-ar','22050','-b:a','40k',f'{out}/{n}.mp3'],check=True);print(n,round(len(w)/sr,2))
os.remove('/tmp/_p.wav')
