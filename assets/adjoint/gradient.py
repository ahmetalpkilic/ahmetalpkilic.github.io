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
def solve(p,i,gradient=True):
    q=base.copy()
    q[roi]=p
    k=2*np.pi*a/[1.31,1.55][i]
    A=G.T@sp.diags(W@q.ravel())@G-sp.diags(k*k+1j*eta.ravel())
    lu=splu(A.tocsc(),permc_spec='MMD_AT_PLUS_A')
    h=lu.solve(b.astype(complex))
    z=F@h
    weights=np.array([0.5,0.5])
    weights[i]=-1.
    loss=weights@abs(z)**2
    if not gradient: return loss
    lam=lu.solve(F.T@(weights*z),trans='H')
    g=-2*W.T@np.real(np.conj(G@lam)*(G@h))
    return loss,g.reshape(m,m)[roi]
def total(p):
    return sum(solve(p,i,False) for i in range(2))
if __name__=='__main__':
    p=np.full((n,n),silicon)
    (l1,g1),(l2,g2)=[solve(p,i) for i in range(2)]
    g=g1+g2
    # At the all-silicon bound only positive perturbations are feasible.
    v=np.maximum(-g,0)
    v/=np.max(v)
    slope=np.sum(g*v)
    l0=l1+l2
    print('initial',l1,l2,l0,'slope',slope,flush=True)
    checks=[]
    for t in (1e-4,1e-5,1e-6,1e-7):
        fd=(total(p+t*v)-l0)/t
        print(t,fd,abs(fd/slope-1),flush=True)
        checks.append([t,fd,abs(fd/slope-1)])
    trial=total(p+.001*v)
    print('trial',trial,'max',abs(g).max(),flush=True)
    data=dict(initial=l0,trial=trial,slope=slope,checks=checks,
              maps=[[float('%.6g'%w) for w in z.ravel()] for z in (g1,g2)])
    with open('gradient.json','w') as f: json.dump(data,f,separators=(',',':'))
