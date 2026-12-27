"""Educational 2D Hz finite-difference model. Run with Python, NumPy and SciPy."""
import numpy as np
import scipy.sparse as sp
from scipy.sparse.linalg import splu
import json

# Micrometres. Row 0 is top (P2). Cell 0 in the design is the top left.
a, n, pad = 0.037, 76, 40
m = n + 2*pad
y,x = np.indices((m,m))
c = m//2
roi = np.s_[pad:-pad,pad:-pad]
silicon = 1/12.25
base = np.ones((m,m))
base[((x < pad) & (abs(y-c)<=8)) | ((abs(x-c)<=8) & ((y<pad)|(y>=m-pad)))] = silicon
# Each row of G forms a nearest-neighbour difference. W averages p on edges.
indices = np.arange(m*m).reshape(m,m)
left = np.r_[indices[:,:-1].ravel(), indices[:-1].ravel()]
right = np.r_[indices[:,1:].ravel(), indices[1:].ravel()]
ii = np.arange(len(left))
I = sp.csr_matrix((np.ones(len(ii)),(ii,left)),shape=(len(ii),m*m))
J = sp.csr_matrix((np.ones(len(ii)),(ii,right)),shape=I.shape)
G,W = J-I,(I+J)*0.5
dist = np.minimum.reduce([x,y,m-1-x,m-1-y])
eta = .45*np.maximum(0,1-dist/22)**3
def probe(v):
    v=v.ravel()
    return v/np.linalg.norm(v)
b=probe((x==26)*np.exp(-.5*((y-c)/5)**2))
F=np.stack([probe((y==row)*np.exp(-.5*((x-c)/5)**2)) for row in (m-1-27,27)])
def channel(p,i,stage):
    q=base.copy()
    q[roi]=p
    k=2*np.pi*a/[1.31,1.55][i]
    A=G.T@sp.diags(W@q.ravel())@G-sp.diags(k*k+1j*eta.ravel())
    lu=splu(A.tocsc(),permc_spec='MMD_AT_PLUS_A')
    h=lu.solve(b.astype(complex))
    z=F@h
    D,X=abs(z[[i,1-i]])**2
    loss=(D-1)**2+X
    if stage=='of':
        K=lu.solve(F.T.astype(complex),trans='T').T
        r=K.conj().T@np.linalg.solve(K@K.conj().T,np.eye(2)[i]-z)
        hc=h+lu.solve(r)
        assert np.linalg.norm(F@hc-np.eye(2)[i])<1e-8
        B=G.T@sp.diags(G@hc)@W[:,indices[roi].ravel()]
        return [D,X],r,B
    weights=np.ones(2)
    weights[i]=2*(D-1)
    lam=lu.solve(F.T@(weights*z),trans='H')
    g=-2*W.T@np.real(np.conj(G@lam)*(G@h))
    return [D,X],loss,g.reshape(m,m)[roi]

def evaluate(p,stage):
    vals,u,v=zip(*(channel(p,i,stage) for i in range(2)))
    if stage=='of':
        return vals,np.concatenate(u),sp.vstack(v).tocsr()
    return vals,sum(u),sum(v)

def update(p,r,B):
    d=np.zeros(p.size)
    for _ in range(30):
        residual=r+B@d
        g=2*(B.conj().T@residual).real
        u=B@g
        alpha=(g@g)/(2*np.vdot(u,u).real)
        while True:
            trial=np.clip(p.ravel()+d-alpha*g,silicon,1)-p.ravel()
            rr=r+B@trial
            if np.vdot(rr,rr).real<=np.vdot(residual,residual).real: break
            alpha*=.5
            if alpha<1e-20: return (p.ravel()+d).reshape(p.shape)
        d=trial
    return p+d.reshape(p.shape)

if __name__=='__main__':
    p=np.full((n,n),silicon)
    history=[]
    def record(p,tag,vals,R=None):
        L=sum((D-1)**2+X for D,X in vals)
        print(tag,np.round(vals,5).ravel(),round(L,7),R,p.max(),flush=True)
        history.append(dict(tag=tag,ports=vals,loss=L,residual=R,p=p.tolist()))
    for j in range(11):
        vals,r,B=evaluate(p,'of')
        record(p,'OF '+str(j),vals,np.vdot(r,r).real)
        if j<10:p=update(p,r,B)
    def refine(p,steps,label):
        vals,L,g=evaluate(p,'adj')
        for j in range(1,steps+1):
            alpha=.001/abs(g).max()
            for _ in range(25):
                trial=np.clip(p-alpha*g,silicon,1)
                vs,l,grad=evaluate(trial,'adj')
                if l <= L+.0001*np.sum(g*(trial-p)):break
                alpha*=.5
            else:break
            p,L,g=trial,l,grad
            record(p,label+str(j),vs)
        return p
    final=refine(p,12,'Adjoint ')
    binary=np.where(final<(1+silicon)/2,silicon,1.)
    print('Si cells after rounding:',np.sum(binary==silicon),flush=True)
    refine(np.full((n,n),silicon),22,'Control ')
    with open('hybrid.json','w') as f:json.dump(history,f)
