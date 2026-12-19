# Direction of movement is positive X. Separate steps keep limbs articulated.
for k in ['pilot','bandit','machine','animal']:
 for i in range(8):
  slot(k+str(i),1,-.82)
  stride=sin(i*pi/4)
  if k in ['pilot','bandit']:
   a=yellow if k=='pilot' else rust
   for j in [-1,1]:
    box(stride*j*1.63,j*.81,.38,1.77,1.13,.77,black,B=.2)
    rod((0,j*.63,1.87),(stride*j*1.63,j*.81,.76),.59,green if k=='pilot' else steel)
    box(1.3-stride*j*.29,j*1.64,2.1,2.3,.96,.96,a,B=.21)
    box(2.4-stride*j*.29,j*1.64,2.12,.7,.92,.89,black,B=.19)
   box(-.32,0,2.31,2.35,3.83,1.47,green if k=='pilot' else steel,B=.44)
   box(-1.65,0,2.33,1.1,2.9,1.46,black,B=.21)
   box(-1.78,0,3.1,.38,2.22,.11,mint if k=='pilot' else red)
   cy(0,0,3.49,1.49,1.14,a,12);cy(0,0,4.1,1.28,.14,a,12)
   box(1.21,0,3.63,.88,2.43,.97,black,B=.29);box(1.57,0,3.84,.32,1.89,.57,mint if k=='pilot' else red,B=.1)
   box(2.64,-1.07,2.67,3.34,.66,.72,steel,B=.13);box(3.96,-1.07,2.68,.78,.7,.77,black)
  elif k=='machine':
   for j in [-1,1]:
    for q in [-1,1]:
     x=q*2.35+j*q*stride*.77;y=j*2.75
     rod((0,0,1.6),(x,y,1.5),.44,steel);cy(x,y,1.03,.63,2.15,black,8);cy(x,y,2.1,.54,.31,rust,8)
   cy(0,0,1.71,2.44,1.63,steel,8);cy(0,0,2.58,2,.34,black,8)
   box(0,0,2.96,2.94,2.99,.64,rust,B=.26);box(1.76,0,2.87,.52,2.59,.67,red)
   for j in [-1,1]:box(0,1.13*j,3.32,2.1,.22,.1,red)
   for j in [-1,1]:rod((1,1.65*j,2.42),(3.86,1.65*j,2.42),.28,steel)
  else:
   for j in [-1,1]:
    for q in [-1,1]:box(q*1.67+stride*j*q*.82,j*1.45,.58,1.15,.85,1.15,black,B=.19)
    rod((2.12,j,1.21),(3.64,j*1.47,1.99),.28,white)
   stone(-.62,0,1.75,3.1,2,1.91,rust);box(1.99,0,1.7,2.16,2.43,2.19,black,B=.54)
   box(3.37,0,1.44,.88,1.41,.94,rust,B=.13)
   for j in [-1,1]:cy(2.52,j*.85,2.84,.21,.24,red)
   for x in [-2,-1,0,1]:obj('cone',x,0,3.38,.54,.45,1.48,steel,N=5)
for k in ['rover','jeep','tank','drill','logger','excavator','bot','drone21']:
 slot(k,1,-.49)
 for sign in [-1,1]:
  box(2.96,sign*1.35,1.85,.43,.65,.36,ice)
  box(-3,sign*1.52,1.72,.24,.71,.37,red)
  box(-.3,sign*1.91,2.17,3.47,.16,.17,ice if k in ['rover','jeep','tank'] else warm)
 a=yellow if k in ['drill','logger','excavator','rover'] else green
 for j in [-1,1]:
  if k in ['rover','jeep']:
   for x in [-2.4,-.78,2.39]:rod((x,1.11*j,.66),(x,1.98*j,.66),.83,black)
  elif k in ['drone21','bot']:
   for q in [-1,1]:
    rod((0,0,1.2),(q*2.49,j*2.59,1.2),.36,roof);cy(q*2.49,j*2.59,1.36,1.26,.51,black);cy(q*2.49,j*2.59,1.68,.99,.1,edge);cy(q*2.49,j*2.59,1.81,.42,.16,mint)
  else:
   box(-.42,j*2,.76,6.41,1.34,1.47,black,B=.26)
   for i in range(11):box(-3.3+i*.57,j*2,1.51,.34,1.27,.1,steel)
 box(-.45,0,1.53,5.72 if k not in ['drone21','bot'] else 3.78,3.2,1.4,a,B=.26)
 if k in ['rover','jeep']:
  box(2.13,0,2,2.84,3.24,2.12,a,B=.31);box(2.65,0,2.76,1.92,3.3,.81,glass,B=.12)
  for j in [-1,1]:box(3.62,j*1.12,1.8,.22,.68,.39,warm)
  for i in range(3):box(i*1.26-2.67,0,2.3,1.14,3.04,1.52,green if k=='rover' else steel,B=.13)
 elif k in ['tank','jeep','bot']:
  cy(-.61,0,2.68,1.75,1,steel,8);cy(-.61,0,3.29,1.54,.25,green,8);rod((0,0,2.97),(4.34,0,2.97),.33,black);box(-.91,0,3.5,.4,2,.1,mint)
 elif k=='drone21':box(1.24,0,2.17,1.06,2.5,.48,glass);box(1.75,0,2.45,.36,1.57,.22,mint)
 else:
  box(-.71,.59,2.8,2.37,1.67,1.46,glass,B=.21);box(-.79,.65,3.64,2.3,1.73,.21,yellow)
  rod((-2,-.63,2.7),(1,-.63,3.87),.47,yellow);rod((1,-.63,3.87),(3.4,0,1.34),.41,yellow)
  if k=='excavator':box(3.38,0,1.16,1.43,3.92,1.57,steel,B=.24)
  elif k=='logger':cy(3.3,0,1.26,1.19,.44,edge,10)
  else:
   for h in range(6):rod((2+h*.36,0,1.63),(2.3+h*.36,0,1.63),1.25-h*.14,edge if h%2 else steel)
for k in ['pine','frost','dry','bush']:
 slot(k,1,-1.13)
 cy(0,0,1.95,.49,4,rust)
 if k=='dry':
  for j in [-1,1]:rod((0,0,1.32),(1.85,j*2.58,3.24),.32,rust);stone(1.85,j*2.58,3.25,1.72,1.52,1.34,grass[0])
 elif k=='bush':
  for j in range(9):stone(2*cos(j),2*sin(j),1.71,1.92,1.92,2.2,pine[j%4])
 else:
  for i in range(5):obj('cone',0,0,1.9+i*1.24,3.88-i*.63,3.88-i*.63,3.67,white if k=='frost' and i>=2 else pine[min(3,i)],U(0,4),N=10)
for k,a in [('stone',rocks[1]),('ironOre',rust),('copperOre',yellow),('coal',black),('quartz',white),('scrap',steel),('oil',glass),('ore',edge)]:
 slot(k,1,-.42)
 for j in range(11):
  x=2.61*cos(j*2.4);y=2.61*sin(j*2.4);stone(x,y,.72,1.38,1.36,1.21,R.choice(rocks))
 for j in range(8):
  x=U(-1.32,1.32);y=U(-1.32,1.32)
  if k=='scrap':box(x,y,1+j*.21,3.53,.81,.56,rust if j%2 else a,j*.7)
  elif k=='oil':cy(x,y,1,.91,2.24,a)
  else:stone(x,y,1.53,1.2,1.52,U(1.33,2.61),a)
for i,k in enumerate(['bastion','tempest','harvester','warden','echo','sovereign']):
 slot(k,1,-.71);a=[yellow,mint,green,white,glass,rust][i]
 for j in range(4+i%3):
  v=2*pi*j/(4+i%3)+.63;x=3.36*cos(v);y=3.36*sin(v)
  rod((0,0,1.46),(x,y,1.87),.59,steel);cy(x,y,1.25,.84,2.49,black,8);cy(x,y,2.59,.75,.32,a,8)
 cy(0,0,1.9,2.71,2.46,steel,10);cy(0,0,3.2,2.28,.34,a,10);vent(0,0,3.44,2.5)
 for j in [-1,1]:box(1.98,1.24*j,3,3.8,.86,.97,black,B=.17);box(3.77,j*1.24,3.17,.48,.86,.97,red)
for k in ['banditCamp','machineCamp','animalCamp','wreck','cache','rockface']:
 slot(k,1,-.78)
 for i in range(10):stone(3.05*cos(i*.628),3.05*sin(i*.628),.44,1.12,1.06,1.19,R.choice(rocks))
 if k in ['machineCamp','banditCamp']:
  box(0,0,1.56,5.48,5.1,2.98,steel if k=='machineCamp' else rust,B=.26)
  for j in [-1,1]:vent(j*1.32,0,3.09,2.34);box(j*1.33,-2.62,2.49,2,.27,.39,red)
  cy(-2,1.76,3.28,.11,3.4,black);cy(-2,1.76,5.09,.21,.49,red)
 elif k=='cache':
  for j in range(5):crate(j-2,0,1,green)
 elif k=='wreck':
  for j in range(14):box(U(-2.41,2.41),U(-2,2),1.23,2.5,.8,1.1,R.choice([rust,steel,black]),j*.72)
 else:
  for j in range(7):stone(U(-1.5,1.5),U(-1.21,1.21),1.92,2.12,2.18,U(1,3),R.choice(rocks))
  if k=='animalCamp':stone(0,-2.21,1.85,1.58,1.65,1.75,black)
