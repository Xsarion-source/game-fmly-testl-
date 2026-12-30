# кости у всех птиц одни и те же, места — свои: [кость, родитель, x, y, z]
import json,os
R=dict(hen=dict(root=(0,.713,-.082),hip=(.19,.245,-.037),foot=.045,tail=(0,.943,-.497),neck=(0,.905,-.007),head=(0,1.158,.215),wing=(.40,.86,.20)),rooster=dict(root=(0,.66,.10),hip=(.163,.26,.13),foot=.05,tail=(0,.90,-.24),neck=(0,.95,.38),head=(0,1.25,.46),wing=(.40,.80,.36)),chick=dict(root=(0,.62,-.10),hip=(.227,.25,-.15),foot=.05,tail=(0,.78,-.72),neck=(0,.92,.02),head=(0,1.0,.12),wing=(.50,.76,.08)))
K=os.environ.get('BIRD') or os.path.basename(os.getcwd())[:-1]; r=R[K]; hx,hy,hz=r['hip']
RIG=[['000',None,*r['root']],['006','000',*r['neck']],['005','006',*r['head']],['003','000',*r['tail']],*[q for s,(a,b,c,w) in((1,('001','008','007','009')),(-1,('002','011','010','012'))) for q in([a,'000',s*hx,hy,hz],[b,a,s*hx,hy*.6,hz],[c,b,s*hx,r['foot'],hz],[w,'000',s*r['wing'][0],r['wing'][1],r['wing'][2]])]]
names=[q[0] for q in RIG]
if __name__=='__main__': json.dump(RIG,open('rig.json','w'))
