"""Writes the original background music for the landing page videos."""
import sys, wave
import numpy as np
R=44100; rng=np.random.default_rng(7); OUT=sys.argv[1]
f=lambda m:440*2**((m-69)/12)
def env(n,a,d): t=np.arange(n)/R; return np.minimum(t/a,1)*np.exp(-t/d)
def pluck(m,s=.5,bright=1.):   # pizzicato string
    n=int(R*s); t=np.arange(n)/R; w=f(m)
    return sum(np.sin(2*np.pi*w*k*t+k)*np.exp(-t*(7+k*5/bright))/k**1.3 for k in range(1,8))*np.minimum(t/.003,1)
def marimba(m,s=.7):
    n=int(R*s); t=np.arange(n)/R; w=f(m)
    return (np.sin(2*np.pi*w*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*w*3.93*t)*np.exp(-t*24)+.1*np.sin(2*np.pi*w*9.2*t)*np.exp(-t*60))*np.minimum(t/.002,1)
def bassoon(m,s):              # reedy, a bit pompous
    n=int(R*s); t=np.arange(n)/R; w=f(m); v=1+.004*np.sin(2*np.pi*5*t)*np.minimum(t/.3,1); p=2*np.pi*w*np.cumsum(v)/R
    x=sum(a*np.sin(k*p) for k,a in enumerate([.6,1,.75,.45,.3,.15,.08],1))
    return x*np.minimum(t/.03,1)*np.minimum((s-t)/.06,1).clip(0)*.45
def bell(m,s=2.5):
    n=int(R*s); t=np.arange(n)/R; w=f(m)
    return (np.sin(2*np.pi*w*t)*np.exp(-t*2.2)+.3*np.sin(2*np.pi*w*2.76*t)*np.exp(-t*6))*np.minimum(t/.002,1)
def keys(m,s=4):               # soft electric piano
    n=int(R*s); t=np.arange(n)/R; w=f(m)
    return np.sin(2*np.pi*w*t+.9*np.exp(-t*4)*np.sin(2*np.pi*w*t))*np.exp(-t*1.1)*np.minimum(t/.008,1)
def pad(m,s):
    n=int(R*s); t=np.arange(n)/R; x=0
    for c in(-.12,-.05,.04,.11):
        w=f(m+c); x=x+sum(np.sin(2*np.pi*w*k*t+rng.uniform(0,6))/k**2.2 for k in range(1,6))
    return x/4*np.minimum(t/1.2,1)*np.minimum((s-t)/1.2,1).clip(0)
def shaker(s=.07): n=int(R*s); x=rng.normal(size=n); return np.diff(x,prepend=0)*env(n,.008,.018)
def tick(hi): n=int(R*.05); t=np.arange(n)/R; return np.sin(2*np.pi*(1900 if hi else 1400)*t)*np.exp(-t*120)
class Song:
    def __init__(s,sec): s.n=int(R*sec); s.x=np.zeros((s.n,2)); s.w=np.zeros((s.n,2))
    def add(s,y,at,g=1.,pan=0.,wet=.2):   # tails wrap round, so the loop has no seam
        i=(int(at*R)+np.arange(len(y)))%s.n
        for c,l in enumerate((np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4))):
            np.add.at(s.x[:,c],i,y*g*l); np.add.at(s.w[:,c],i,y*g*l*wet)
    def save(s,name,room=1.2):
        t=np.arange(int(R*room*1.5))/R; out=s.x.copy()
        for c in(0,1):
            ir=rng.normal(size=len(t))*np.exp(-t*6/room); ir=np.convolve(ir,np.ones(6)/6,'same'); ir/=np.sqrt((ir**2).sum())
            H=np.fft.rfft(np.pad(ir,(0,max(0,s.n-len(ir))))[:s.n]); out[:,c]+=np.fft.irfft(np.fft.rfft(s.w[:,c])*H,s.n)
        rms=np.sqrt((out**2).mean()); out=np.tanh(out/rms*.16*1.0)
        out*=min(1,.9/abs(out).max()); print(name,round(s.n/R,2),'s peak',round(abs(out).max(),2),'rms',round(float(np.sqrt((out**2).mean())),3))
        w=wave.open(f'{OUT}/{name}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()

# Town Rules: an oom-pah march for people who take silly laws seriously
b=60/104; S=Song(16*4*b)
ch=[('F',53,[57,60,65]),('F',53,[57,60,65]),('Db',49,[56,61,65]),('C',48,[55,58,64]),('F',53,[57,60,65]),('D',50,[54,60,66]),('Gm',55,[58,62,67]),('C',48,[55,58,64])]
ch+=[('Bb',46,[58,62,65]),('Bdim',47,[56,62,65]),('F',48,[57,60,65]),('D',50,[54,60,66]),('Gm',55,[58,62,67]),('Db',49,[56,61,65]),('C',48,[55,58,64]),('F',53,[57,60,65])]
for i,(_,r,c) in enumerate(ch):
    T=i*4*b
    for k in(0,2): S.add(pluck(r-12 if k==0 else r-5-12 if r>50 else r+7-12,.6),T+k*b,.8)
    for k in(1,3):
        for j,m in enumerate(c): S.add(pluck(m,.28,1.4),T+k*b,.24,-.35+.2*j)
    for e in range(8): S.add(shaker(),T+(e/2+(.04 if e%2 else 0))*b,.10 if e%2 else .05,.4,.05)
mel=[(0,72,.5),(.5,69,.5),(1,65,.5),(2.5,67,.5),(3,68,.5),(3.5,69,.5), (4,72,1),(6,74,.5),(6.5,72,.5), (8,73,.5),(8.5,70,.5),(9,68,1),(11,65,.5),(11.5,68,.5),(12,67,1),(14,64,.5),(14.5,60,.5),
 (16,72,.5),(16.5,69,.5),(17,65,.5),(18.5,69,.5),(19,72,.5),(20,75,.5),(20.5,74,.5),(21,72,1),(23,66,.5),(24,70,.5),(24.5,74,.5),(25,79,1),(27,77,.5),(28,76,.5),(28.5,74,.5),(29,73,.5),(29.5,72,.5),(30,67,1)]
for q,m,d in mel: S.add(marimba(m),q*b,.75,.15,.3); S.add(marimba(m+12,.4),q*b,.12,.35,.4)
for q,m,d in [(32,58,1.4),(33.5,60,.5),(34,62,1.8),(36,59,1.4),(37.5,60,.5),(38,62,1.8),(40,60,.9),(41,57,.9),(42,53,1.8),(44,54,.9),(45,57,.9),(46,60,1.8),(48,58,.9),(49,62,.9),(50,67,1.8),(52,65,.9),(53,61,.9),(54,56,1.8),(56,55,.9),(57,58,.9),(58,64,1.8),(60,65,1.6)]: S.add(bassoon(m,d*b),q*b,.42,-.2,.25)
for q,m in [(35.5,77),(39.5,77),(43,81),(43.5,84),(47,78),(51,79),(51.5,82),(55,80),(59,76),(59.5,79),(62,77),(62.5,72),(63,65)]: S.add(marimba(m),q*b,.4,.4,.4)
S.save('Town Rules',.7)

# Hold That Look: ticking, and nothing happens
b=.5; S=Song(16)
for i in range(32): S.add(tick(i%2==0),i*b,.5,.1,.5)
for i,m in enumerate([41,41,42,41]): S.add(bassoon(m,3.6)*np.interp(np.arange(int(R*3.6)),[0,R*3.6],[.6,1]),i*4,.5,0,.4); S.add(pad(m+19,3.9),i*4,.35,0,.6)
for q,m in [(3.5,72),(3.75,73),(7.5,72),(7.75,71),(11.5,73),(11.75,74),(15.25,72),(15.5,71),(15.75,70)]: S.add(pluck(m,.4,1.4),q,.6,.3,.5)
S.save('Hold That Look',1.4)

# Somebody Kept It: for the moment everyone understands
b=60/63; S=Song(8*4*b)
ch=[(43,[59,62,66,69]),(42,[57,61,64,69]),(40,[55,59,62,66]),(45,[57,59,64,67]),(43,[59,62,66,71]),(42,[58,61,64,66]),(47,[57,62,66,69]),(45,[55,59,61,66])]
for i,(r,c) in enumerate(ch):
    T=i*4*b; S.add(keys(r,4.5),T,.55,0,.3); S.add(keys(r+12,2),T+2.5*b,.2,0,.3)
    for j,m in enumerate(c): S.add(pad(m,4*b+1.1),T-.1,.34,-.5+.33*j,.7); S.add(keys(m,3.5),T+(j*.5+.5)*b,.27,-.3+.2*j,.5)
for q,m,d in [(1,78,1),(2.5,76,.5),(3,74,1),(5,73,1),(6,76,2),(9,74,1),(10.5,71,.5),(11,74,1),(13,71,3),(17,78,1),(18.5,79,.5),(19,81,1),(21,78,1),(22,73,2),(25,74,1),(26,78,1),(27,76,.5),(27.5,74,.5),(28,73,1),(30,69,2)]: S.add(bell(m),q*b,.3,.2,.8)
S.save('Somebody Kept It',2.8)
