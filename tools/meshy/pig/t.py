import sys; from ink import *; from poses import *
def V(k,i,d):
    y=d*45
    if k=='walk': return('stand',y,30,walk(i/12),'')
    if k=='look': return('stand',y,30,look(i),'')
    if k=='lie': return('stand',y,30,lie(min(1,(i+1)/9),-1 if d in(1,3) else 1),'_s' if i==9 else '')
    if k=='graze': return('stand',y,30,graze(i),'')
    if k=='mud': return('stand',y,30,mud(i,-1 if d in(1,3) else 1),'_s')
if __name__=='__main__':
    L=eval(sys.argv[1]); R=render([V(*q) for q in L],300,300,.56,(0,.30,0),2,2.4,True); sheet([over(q,1 if L[i][0] in('mud','lie') else 0) for i,q in enumerate(R)],int(sys.argv[2]),'#7fa43d').save(sys.argv[3])
