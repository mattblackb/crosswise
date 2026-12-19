const long='crossword pineapple evergreen nighttime starlight chocolate blackbird newspaper bookshelf butterfly blueberry yesterday adventure sunflower strawberry waterfall moonlight lighthouse afternoon breakfast jellyfish sandpaper underfoot snowflake snowstorm shoelaces architect astronaut education telephone beautiful lightning recycling something classroom sunflower crocodile elephants orchestra landscape vegetable favourite dangerous houseboat spaceship wonderful coastline cardboard evergreen goldsmith booklover wealthier pineapple windmills housework beachball crocodile blackmail icecream rainbow waterfall detective pineapple detective afternoon blueprint'.toUpperCase().split(' ').filter(w=>w.length===9)
const short='cape cope caps bean lean mean owns berg oops deli duet once ante deer diet yeti able ache acid acre aged also area army atom aunt away baby back ball band bank bare bark base bath bear beat beef been beer bell belt best bike bird blow blue boat body bold bone book boom born both bowl bulk burn busy cake call calm came camp card care cart case cash cast cave cell chat chin city club coal coat cold come cook cool cost crew crop dark date dawn days dead deal dear deep desk door down draw drop dust each earn east easy edge else even ever face fact fair fall farm fast fear feed feel feet fill film find fine fire fish five flat flow food foot form four free from full game gate girl give glad goal gold good grow hair half hand hard head hear heat help here high hill hold home hope hour idea into iron join jump keep king know land last late lead left less life like line list live long look love make many mark mind miss more move name near need news next nice note open over part past path pick plan play poor pull push rain read real rest rich ride ring rise road rock role room rule safe sale same save seat ship shop show side sign site size skin slow snow soft star stay step stop such sure take talk team tell term test text than that then they thin time told took town tree true turn unit upon used very wait walk wall want warm wash water wave ways week well went west what when wide wind wine wish wood word work year your rose seat tide spot tear trap rats pots stone rate east nest sale salt keen feet tent pear loan road moon bone kind glow swan'.toUpperCase().split(' ').filter(w=>w.length===4)
const pick=a=>a[Math.floor(Math.random()*a.length)]
export function grid(){
 for(let attempt=0;attempt<5000;attempt++){
  const center=pick(long)
  const cols=[0,2,6,8].map(i=>pick(long.filter(w=>w[4]===center[i]&&w!==center)))
  if(cols.includes(undefined)||new Set(cols).size!==4)continue
  const result=[]
  for(const i of [0,2,4,6,8]){
   if(i===4){result.push(center);continue}
   for(const j of [0,2]){
    const offset=j===0?0:1
    result.push(pick(short.filter(w=>!result.includes(w)&&w[offset]===cols[j][i]&&w[offset+2]===cols[j+1][i])))
   }
  }
  if(!result.includes(undefined))return result.concat(cols)
 }
 return 'CAPE BEAN OWNS BERG STARLIGHT OOPS DELI DUET ONCE CROSSWORD PINEAPPLE EVERGREEN NIGHTTIME'.split(' ')
}
