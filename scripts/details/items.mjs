/**
 * What each held item of Pokémon Champions does, in our own words. Showdown has
 * no long text for items, so these are written here, by family. The numbers were
 * checked against its item code. Japanese writes names as {Close Combat}, like
 * data/details/ja.json.
 */

const TYPES = {
  normal: ["Normal", "ノーマル"],
  fire: ["Fogo", "ほのお"],
  water: ["Água", "みず"],
  electric: ["Elétrico", "でんき"],
  grass: ["Planta", "くさ"],
  ice: ["Gelo", "こおり"],
  fighting: ["Lutador", "かくとう"],
  poison: ["Veneno", "どく"],
  ground: ["Terra", "じめん"],
  flying: ["Voador", "ひこう"],
  psychic: ["Psíquico", "エスパー"],
  bug: ["Inseto", "むし"],
  rock: ["Pedra", "いわ"],
  ghost: ["Fantasma", "ゴースト"],
  dragon: ["Dragão", "ドラゴン"],
  dark: ["Sombrio", "あく"],
  steel: ["Aço", "はがね"],
  fairy: ["Fada", "フェアリー"],
};

const typeName = (type) => ({
  en: type[0].toUpperCase() + type.slice(1),
  pt: TYPES[type][0],
  ja: TYPES[type][1],
});

const boostsType = (type) => {
  const name = typeName(type);
  return {
    en: `Multiplies the power of the holder's ${name.en}-type attacks by 1.2, on top of the same-type bonus. It works every turn and has no drawback.`,
    pt: `Multiplica por 1,2 o poder dos ataques do tipo ${name.pt} de quem o segura, além do bônus de mesmo tipo. Vale em todos os turnos e não tem desvantagem.`,
    ja: `持たせると${name.ja}タイプの攻撃の威力が1.2倍になる。タイプ一致の補正とも重なる。毎ターン効果があり、デメリットはない。`,
  };
};

const weakensType = (type) => {
  const name = typeName(type);
  return {
    en: `When a super effective ${name.en}-type attack hits the holder, it eats the Berry and takes half the damage: 2× becomes 1×, and 4× becomes 2×. It isn't used on neutral hits, nor when a substitute takes the hit.`,
    pt: `Quando um ataque supereficaz do tipo ${name.pt} atinge quem a segura, ele come a Berry e sofre metade do dano: 2× vira 1×, e 4× vira 2×. Não é gasta em ataques neutros nem quando um substituto recebe o golpe.`,
    ja: `効果ばつぐんの${name.ja}タイプの攻撃を受けると、きのみを食べてダメージを半分にする。2倍は1倍、4倍は2倍になる。等倍の攻撃や、みがわりが受けた攻撃では使われない。`,
  };
};

const cures = (en, pt, ja) => ({
  en: `The holder eats it as soon as it ${en}, so it doesn't lose a turn to it. It works once.`,
  pt: `Quem a segura come a Berry assim que ${pt}, sem perder nenhum turno por isso. Funciona uma vez.`,
  ja: `${ja}と、すぐに食べて治す。そのせいで行動できなくなることはない。1回だけ使える。`,
});

const seed = (terrain, stat) => {
  const names = { def: ["Defense", "Defesa", "防御"], spd: ["Special Defense", "Defesa Especial", "特防"] }[stat];
  return {
    en: `Raises the holder's ${names[0]} by 1 stage (1.5×) as soon as ${terrain} starts, or when the holder enters while it is active. It works even for a Pokémon that isn't on the ground, and only once.`,
    pt: `Aumenta a ${names[1]} de quem o segura em 1 estágio (1,5×) assim que ${terrain} começa, ou quando ele entra em campo com o terreno ativo. Funciona até para um Pokémon que não esteja no chão, e só uma vez.`,
    ja: `{${terrain}}が始まったときや、その間に場に出たときに、持っているポケモンの${names[2]}を1段階（1.5倍）上げる。地面にいないポケモンにも効く。1回だけ使える。`,
  };
};

const rock = (weather, move, ability) => ({
  en: `The ${weather.en} the holder brings, by ${move} or by its Ability (such as ${ability}), lasts 8 turns instead of 5. The turn it starts counts. The item isn't used up, and the weather goes on even if the holder leaves the field.`,
  pt: `${weather.pt} que quem o segura traz, por ${move} ou pela habilidade (como ${ability}), dura 8 turnos em vez de 5, contando o turno em que começa. O item não é gasto, e o clima continua mesmo que ele saia de campo.`,
  ja: `{${move}}や特性（{${ability}}など）で変えた${weather.ja}が、5ターンではなく8ターン続く。始まったターンも数える。道具はなくならず、持っているポケモンが場を離れても天気は続く。`,
});

const choice = (en, pt, ja) => ({
  en: `Multiplies the holder's ${en} by 1.5, but after its first move it can only use that same move until it switches out. The bonus isn't a stat stage: it adds up with them, and moves that reset stages don't remove it.`,
  pt: `Multiplica ${pt} de quem o segura por 1,5, mas, depois do primeiro golpe, ele só pode usar esse mesmo golpe até sair de campo. O bônus não é um estágio de atributo: soma-se a eles e não some com golpes que zeram os estágios.`,
  ja: `持たせると${ja}が1.5倍になるが、最初に使った技しか交代するまで出せなくなる。能力ランクとは別の補正なので、ランクの変化と重なり、ランクをもとに戻す技でも消えない。`,
});

const powers = (en, pt, ja) => ({
  en: `Multiplies the power of all of the holder's ${en} attacks by 1.1, whatever their type. It is weaker than an item for a single type (1.2×), but works on every one.`,
  pt: `Multiplica por 1,1 o poder de todos os ataques ${pt} de quem o segura, de qualquer tipo. É mais fraco que um item de um tipo só (1,2×), mas vale para todos.`,
  ja: `持たせるとタイプに関係なく${ja}の威力が1.1倍になる。1つのタイプだけを強くする道具（1.2倍）より弱いが、すべてのタイプに効く。`,
});

const TYPE_ITEMS = {
  blackbelt: "fighting", blackglasses: "dark", charcoal: "fire", dragonfang: "dragon",
  fairyfeather: "fairy", hardstone: "rock", magnet: "electric", metalcoat: "steel",
  miracleseed: "grass", mysticwater: "water", nevermeltice: "ice", poisonbarb: "poison",
  sharpbeak: "flying", silkscarf: "normal", silverpowder: "bug", softsand: "ground",
  spelltag: "ghost", twistedspoon: "psychic",
};

const TYPE_BERRIES = {
  babiriberry: "steel", chartiberry: "rock", chopleberry: "fighting", cobaberry: "flying",
  colburberry: "dark", habanberry: "dragon", kasibberry: "ghost", kebiaberry: "poison",
  occaberry: "fire", passhoberry: "water", payapaberry: "psychic", rindoberry: "grass",
  roseliberry: "fairy", shucaberry: "ground", tangaberry: "bug", wacanberry: "electric",
  yacheberry: "ice",
};

const MEGA_STONE = {
  en: "The Pokémon it belongs to can Mega Evolve once per battle, right before it moves, and only one Pokémon of each team can do it. Its stats, types, and Ability change until the end of the battle, even if it switches out. Opponents can't remove the stone from it.",
  pt: "O Pokémon a que ela pertence pode Megaevoluir uma vez por batalha, logo antes de agir, e só um Pokémon de cada time pode fazer isso. Os atributos, os tipos e a habilidade mudam até o fim da batalha, mesmo que ele saia de campo. Os oponentes não conseguem tirar a pedra dele.",
  ja: "対応するポケモンが、1回の対戦で1度だけ、動く直前にメガシンカできる。メガシンカできるのは1チームに1匹だけ。能力、タイプ、特性は、交代しても対戦が終わるまで変わったままになる。相手はこの石を失わせられない。",
};

const NOTES = {
  ...Object.fromEntries(Object.entries(TYPE_ITEMS).map(([id, type]) => [id, boostsType(type)])),
  ...Object.fromEntries(Object.entries(TYPE_BERRIES).map(([id, type]) => [id, weakensType(type)])),

  chilanberry: {
    en: "When a Normal-type attack hits the holder, it eats the Berry and takes half the damage. Unlike the other Berries of this kind, the attack doesn't need to be super effective.",
    pt: "Quando um ataque do tipo Normal atinge quem a segura, ele come a Berry e sofre metade do dano. Ao contrário das outras Berries desse tipo, o ataque não precisa ser supereficaz.",
    ja: "ノーマルタイプの攻撃を受けると、きのみを食べてダメージを半分にする。同じ仲間のきのみと違い、効果ばつぐんでなくても働く。",
  },
  aspearberry: cures("is frozen", "é congelado", "こおり状態になる"),
  cheriberry: cures("is paralyzed", "é paralisado", "まひ状態になる"),
  pechaberry: cures("is poisoned, badly or not", "é envenenado, gravemente ou não", "どくかもうどく状態になる"),
  persimberry: cures("becomes confused", "fica confuso", "混乱する"),
  rawstberry: cures("is burned", "é queimado", "やけど状態になる"),
  lumberry: cures("gets any status condition or becomes confused", "recebe qualquer condição de status ou fica confuso", "状態異常か混乱になる"),
  chestoberry: {
    en: "The holder eats it as soon as it falls asleep, and wakes up. With Rest, it restores all its HP and is awake for the next turn. It works once.",
    pt: "Quem a segura come a Berry assim que adormece, e acorda. Com Rest, ele recupera todo o HP e já está acordado no turno seguinte. Funciona uma vez.",
    ja: "眠るとすぐに食べて目を覚ます。{Rest}と合わせると、HPを全回復して次のターンにはもう起きている。1回だけ使える。",
  },
  sitrusberry: {
    en: "The holder eats it as soon as its HP drops to 1/2 or less, and restores 1/4 of its maximum HP. It works once.",
    pt: "Quem a segura come a Berry assim que o HP cai para 1/2 ou menos, e recupera 1/4 do HP máximo. Funciona uma vez.",
    ja: "HPが1/2以下になるとすぐに食べて、最大HPの1/4を回復する。1回だけ使える。",
  },
  oranberry: {
    en: "The holder eats it as soon as its HP drops to 1/2 or less, and restores 10 HP. The amount is fixed, so a Sitrus Berry heals more on anyone with more than 40 HP.",
    pt: "Quem a segura come a Berry assim que o HP cai para 1/2 ou menos, e recupera 10 HP. O valor é fixo, então a Sitrus Berry cura mais em quem tem mais de 40 HP.",
    ja: "HPが1/2以下になるとすぐに食べて、HPを10回復する。回復量は決まっているので、最大HPが40より多ければ{Sitrus Berry}のほうが多く回復する。",
  },
  leppaberry: {
    en: "The holder eats it as soon as one of its moves runs out of PP, and that move gets 10 PP back. It works once.",
    pt: "Quem a segura come a Berry assim que um dos golpes fica sem PP, e esse golpe recupera 10 PP. Funciona uma vez.",
    ja: "技のPPが0になるとすぐに食べて、その技のPPを10回復する。1回だけ使える。",
  },

  electricseed: seed("Electric Terrain", "def"),
  grassyseed: seed("Grassy Terrain", "def"),
  mistyseed: seed("Misty Terrain", "spd"),
  psychicseed: seed("Psychic Terrain", "spd"),
  terrainextender: {
    en: "The Electric, Grassy, Misty, or Psychic Terrain the holder starts, by move or by Ability, lasts 8 turns instead of 5. The turn it starts counts. The item isn't used up, and the terrain goes on even if the holder leaves the field.",
    pt: "Electric, Grassy, Misty ou Psychic Terrain iniciado por quem o segura, por golpe ou habilidade, dura 8 turnos em vez de 5, contando o turno em que começa. O item não é gasto, e o terreno continua mesmo que ele saia de campo.",
    ja: "持っているポケモンが技や特性で出した{Electric Terrain}、{Grassy Terrain}、{Misty Terrain}、{Psychic Terrain}が、5ターンではなく8ターン続く。始まったターンも数える。道具はなくならず、場を離れてもフィールドは続く。",
  },
  heatrock: rock({ en: "sun", pt: "O Sol", ja: "晴れ" }, "Sunny Day", "Drought"),
  damprock: rock({ en: "rain", pt: "A Chuva", ja: "雨" }, "Rain Dance", "Drizzle"),
  smoothrock: rock({ en: "sandstorm", pt: "A Tempestade de Areia", ja: "砂嵐" }, "Sandstorm", "Sand Stream"),
  icyrock: rock({ en: "snow", pt: "A Neve", ja: "雪" }, "Snowscape", "Snow Warning"),
  lightclay: {
    en: "Reflect, Light Screen, and Aurora Veil used by the holder last 8 turns instead of 5. The item isn't used up, and the screens stay even if the holder leaves the field.",
    pt: "Reflect, Light Screen e Aurora Veil usados por quem o segura duram 8 turnos em vez de 5. O item não é gasto, e as telas ficam mesmo que ele saia de campo.",
    ja: "持っているポケモンが使った{Reflect}、{Light Screen}、{Aurora Veil}が、5ターンではなく8ターン続く。道具はなくならず、場を離れても壁は残る。",
  },

  choiceband: choice("Attack", "o Ataque", "攻撃"),
  choicespecs: choice("Special Attack", "o Ataque Especial", "特攻"),
  choicescarf: choice("Speed", "a Velocidade", "素早さ"),
  assaultvest: {
    en: "Multiplies the holder's Special Defense by 1.5 against special attacks, but it can't choose status moves, not even Protect. The bonus isn't a stat stage: it adds up with them.",
    pt: "Multiplica por 1,5 a Defesa Especial de quem o segura contra ataques especiais, mas ele não pode escolher golpes de status, nem Protect. O bônus não é um estágio de atributo: soma-se a eles.",
    ja: "持たせると、特殊技を受けるときの特防が1.5倍になるが、変化技を選べなくなる。{Protect}も使えない。能力ランクとは別の補正なので、ランクの変化と重なる。",
  },
  lifeorb: {
    en: "Multiplies the damage of all the holder's attacks by 1.3. After each attack that hits, the holder loses 1/10 of its maximum HP, once even if the attack hits several times or several targets. It loses none with the Magic Guard Ability, or when Sheer Force removes the attack's secondary effect.",
    pt: "Multiplica por 1,3 o dano de todos os ataques de quem o segura. Depois de cada ataque que acerta, ele perde 1/10 do HP máximo, uma vez só, mesmo que o ataque acerte várias vezes ou vários alvos. Não perde nada com a habilidade Magic Guard, nem quando Sheer Force remove o efeito secundário do ataque.",
    ja: "持たせると、すべての攻撃のダメージが1.3倍になる。攻撃が当たるたびに最大HPの1/10を失う。連続攻撃や複数に当たる技でも、失うのは1回だけ。特性{Magic Guard}のときや、{Sheer Force}で技の追加効果が消えたときは失わない。",
  },
  expertbelt: {
    en: "Multiplies the damage of the holder's super effective attacks by 1.2. It does nothing on neutral or resisted hits, and has no drawback.",
    pt: "Multiplica por 1,2 o dano dos ataques supereficazes de quem o segura. Não faz nada em ataques neutros ou resistidos, e não tem desvantagem.",
    ja: "持たせると、効果ばつぐんの攻撃のダメージが1.2倍になる。等倍や半減の攻撃には効果がない。デメリットはない。",
  },
  muscleband: powers("physical", "físicos", "物理技"),
  wiseglasses: powers("special", "especiais", "特殊技"),
  metronome: {
    en: "Each time in a row the holder uses the same move, its damage grows: 1×, 1.2×, 1.4×, 1.6×, 1.8×, and 2× from the sixth time on. It starts again if the move fails or the holder uses another one.",
    pt: "A cada vez seguida que quem o segura usa o mesmo golpe, o dano cresce: 1×, 1,2×, 1,4×, 1,6×, 1,8× e 2× a partir da sexta vez. Volta ao início se o golpe falhar ou se ele usar outro.",
    ja: "同じ技を続けて使うたびにダメージが増える。1倍、1.2倍、1.4倍、1.6倍、1.8倍と上がり、6回目からは2倍になる。技が失敗するか別の技を使うと、最初に戻る。",
  },
  normalgem: {
    en: "Multiplies the power of the holder's first Normal-type attack by 1.3, and is used up by it. Status moves don't use it.",
    pt: "Multiplica por 1,3 o poder do primeiro ataque do tipo Normal de quem o segura e é gasta nele. Golpes de status não a gastam.",
    ja: "持っているポケモンが最初に使うノーマルタイプの攻撃の威力を1.3倍にして、なくなる。変化技では使われない。",
  },
  lightball: {
    en: "Doubles the Attack and Special Attack of a Pikachu, in any of its forms. On any other Pokémon it does nothing.",
    pt: "Dobra o Ataque e o Ataque Especial de um Pikachu, em qualquer uma de suas formas. Em outros Pokémon, não faz nada.",
    ja: "どの姿のピカチュウでも、攻撃と特攻が2倍になる。ほかのポケモンに持たせても効果はない。",
  },
  leek: {
    en: "Raises the critical hit chance of a Farfetch'd or Sirfetch'd by 2 stages: 1 in 2 for most attacks, and always for those that crit easily.",
    pt: "Aumenta em 2 estágios a chance de acerto crítico de um Farfetch'd ou Sirfetch'd: 1 em 2 na maioria dos ataques, e sempre nos que têm mais chance de crítico.",
    ja: "カモネギとネギガナイトの急所ランクを2段階上げる。ほとんどの攻撃は1/2の確率で、急所に当たりやすい技は必ず急所に当たる。",
  },
  scopelens: {
    en: "Raises the holder's critical hit chance by 1 stage: from 1 in 24 to 1 in 8, or from 1 in 8 to 1 in 2 for attacks that crit easily.",
    pt: "Aumenta em 1 estágio a chance de acerto crítico de quem o segura: de 1 em 24 para 1 em 8, ou de 1 em 8 para 1 em 2 nos ataques com mais chance de crítico.",
    ja: "持たせると急所ランクが1段階上がる。急所に当たる確率は1/24から1/8に、急所に当たりやすい技は1/8から1/2になる。",
  },

  brightpowder: {
    en: "Multiplies the accuracy of moves used against the holder by 0.9: 100% becomes 90%. Moves that never miss are not affected.",
    pt: "Multiplica por 0,9 a precisão dos golpes usados contra quem o segura: 100% vira 90%. Golpes que nunca erram não são afetados.",
    ja: "持っているポケモンが受ける技の命中率が0.9倍になる。100%なら90%になる。必ず当たる技には効果がない。",
  },
  widelens: {
    en: "Multiplies the accuracy of the holder's moves by 1.1: 90% becomes 99%, and 85% becomes 93.5%.",
    pt: "Multiplica por 1,1 a precisão dos golpes de quem o segura: 90% vira 99%, e 85% vira 93,5%.",
    ja: "持たせると技の命中率が1.1倍になる。90%なら99%、85%なら93.5%になる。",
  },
  zoomlens: {
    en: "Multiplies the accuracy of the holder's moves by 1.2 when the target has already moved this turn: 80% becomes 96%. It suits slow Pokémon.",
    pt: "Multiplica por 1,2 a precisão dos golpes de quem o segura quando o alvo já agiu no turno: 80% vira 96%. Combina com Pokémon lentos.",
    ja: "そのターンにもう行動した相手に使うと、技の命中率が1.2倍になる。80%なら96%になる。遅いポケモンに向いている。",
  },
  quickclaw: {
    en: "Each turn the holder has a 20% chance to move before others using moves of the same priority, whatever their Speed. It doesn't get ahead of moves with higher priority.",
    pt: "A cada turno, quem o segura tem 20% de chance de agir antes dos que usam golpes de mesma prioridade, qualquer que seja a Velocidade deles. Não passa na frente de golpes com prioridade maior.",
    ja: "毎ターン20%の確率で、同じ優先度の技の中で素早さに関係なく一番先に動ける。優先度の高い技よりは先に動けない。",
  },
  kingsrock: {
    en: "Gives the holder's attacks a 10% chance to make the target flinch, if they don't have one already. Each hit of a multi-hit attack has its own chance. It only matters if the holder moves first.",
    pt: "Dá aos ataques de quem o segura 10% de chance de fazer o alvo recuar, se já não tiverem essa chance. Cada acerto de um ataque múltiplo tem a sua. Só adianta se ele agir antes do alvo.",
    ja: "ひるませる効果のない攻撃に、10%の確率で相手をひるませる効果をつける。連続攻撃は1回ごとに判定する。相手より先に動かないと意味がない。",
  },
  focussash: {
    en: "If the holder's HP is full, it survives with 1 HP an attack that would knock it out, and the item is used up. It covers a single hit: any damage before it, such as from entry hazards or weather, or the second hit of the same attack, gets around it.",
    pt: "Com o HP cheio, quem o segura sobrevive com 1 HP a um ataque que o faria desmaiar, e o item é gasto. Vale para um único acerto: qualquer dano antes, como o de armadilhas de entrada ou do clima, ou o segundo acerto do mesmo ataque, passa por ele.",
    ja: "HPが満タンのとき、ひんしになる攻撃を受けてもHPが1残り、道具はなくなる。防げるのは1発だけ。設置技や天気などで先にダメージを受けたときや、連続攻撃の2発目は防げない。",
  },
  focusband: {
    en: "Whatever its HP, the holder has a 10% chance to survive with 1 HP an attack that would knock it out. It isn't used up, so it can work again.",
    pt: "Com qualquer HP, quem o segura tem 10% de chance de sobreviver com 1 HP a um ataque que o faria desmaiar. Não é gasto, então pode funcionar de novo.",
    ja: "HPがいくつでも、ひんしになる攻撃を受けたときに10%の確率でHPが1残る。なくならないので、何度でも働く可能性がある。",
  },
  leftovers: {
    en: "At the end of each turn, the holder restores 1/16 of its maximum HP. It cancels the damage of a burn or of a sandstorm.",
    pt: "No fim de cada turno, quem o segura recupera 1/16 do HP máximo. Isso anula o dano de uma queimadura ou da Tempestade de Areia.",
    ja: "毎ターンの終わりに最大HPの1/16を回復する。やけどや砂嵐のダメージと同じ量になる。",
  },
  shellbell: {
    en: "After an attack, the holder restores 1/8 of the damage it dealt, adding up every hit and every target.",
    pt: "Depois de um ataque, quem o segura recupera 1/8 do dano que causou, somando todos os acertos e todos os alvos.",
    ja: "攻撃した後、与えたダメージの1/8を回復する。連続攻撃や複数の相手に与えたダメージは合計する。",
  },
  bigroot: {
    en: "Multiplies by 1.3 the HP the holder restores with draining moves such as Giga Drain, and with Leech Seed, Strength Sap, Aqua Ring, and Ingrain. The damage doesn't change.",
    pt: "Multiplica por 1,3 o HP que quem o segura recupera com golpes de dreno, como Giga Drain, e com Leech Seed, Strength Sap, Aqua Ring e Ingrain. O dano não muda.",
    ja: "{Giga Drain}のようにHPを吸い取る技や、{Leech Seed}、{Strength Sap}、{Aqua Ring}、{Ingrain}で回復する量が1.3倍になる。ダメージは変わらない。",
  },
  bindingband: {
    en: "Binding moves used by the holder, such as Fire Spin and Whirlpool, take 1/6 of the target's maximum HP per turn instead of 1/8.",
    pt: "Golpes que prendem usados por quem o segura, como Fire Spin e Whirlpool, tiram 1/6 do HP máximo do alvo por turno em vez de 1/8.",
    ja: "{Fire Spin}や{Whirlpool}のようなバインド技で、相手が毎ターン失うHPが最大HPの1/8から1/6になる。",
  },

  flameorb: {
    en: "Burns the holder at the end of the turn, unless it can't be burned, like a Fire type. It is held on purpose: a burn powers up the Guts Ability and the move Facade, and stops any other status condition.",
    pt: "Queima quem o segura no fim do turno, a menos que ele não possa ser queimado, como o tipo Fogo. É usado de propósito: a queimadura fortalece a habilidade Guts e o golpe Facade, e impede qualquer outra condição de status.",
    ja: "ターンの終わりに、持っているポケモンをやけど状態にする。ほのおタイプのようにやけどにならないポケモンには効かない。特性{Guts}や{Facade}を強くしたり、ほかの状態異常を防いだりするために、わざと持たせる。",
  },
  toxicorb: {
    en: "Badly poisons the holder at the end of the turn, unless it can't be poisoned, like Poison and Steel types. It is held on purpose: poison heals a Pokémon with Poison Heal, powers up Guts, Toxic Boost, and the move Facade, and stops any other status condition.",
    pt: "Envenena gravemente quem o segura no fim do turno, a menos que ele não possa ser envenenado, como os tipos Veneno e Aço. É usado de propósito: o veneno cura um Pokémon com Poison Heal, fortalece Guts, Toxic Boost e o golpe Facade, e impede qualquer outra condição de status.",
    ja: "ターンの終わりに、持っているポケモンをもうどく状態にする。どくタイプやはがねタイプのようにどくにならないポケモンには効かない。特性{Poison Heal}で回復したり、{Guts}、{Toxic Boost}、{Facade}を強くしたり、ほかの状態異常を防いだりするために、わざと持たせる。",
  },
  ironball: {
    en: "Halves the holder's Speed and brings it to the ground: Ground-type attacks, Spikes, Sticky Web, and terrains affect it even if it is a Flying type or has Levitate. A Flying type takes neutral damage from Ground.",
    pt: "Reduz a Velocidade de quem o segura pela metade e o traz para o chão: ataques do tipo Terra, Spikes, Sticky Web e terrenos o afetam mesmo que ele seja do tipo Voador ou tenha Levitate. Um Pokémon do tipo Voador recebe dano neutro de Terra.",
    ja: "持たせると素早さが半分になり、地面にいる扱いになる。ひこうタイプや特性{Levitate}でも、じめんタイプの攻撃、{Spikes}、{Sticky Web}、フィールドの影響を受ける。ひこうタイプはじめんタイプの攻撃を等倍で受ける。",
  },
  airballoon: {
    en: "The holder floats: Ground-type attacks, Spikes, Toxic Spikes, Sticky Web, and terrains don't affect it. The balloon pops when any attack hits the holder, even through a substitute. It doesn't work during Gravity.",
    pt: "Quem o segura flutua: ataques do tipo Terra, Spikes, Toxic Spikes, Sticky Web e terrenos não o afetam. O balão estoura quando qualquer ataque o atinge, mesmo com um substituto na frente. Não funciona durante Gravity.",
    ja: "持たせると宙に浮き、じめんタイプの攻撃、{Spikes}、{Toxic Spikes}、{Sticky Web}、フィールドの影響を受けなくなる。攻撃を受けると、みがわりがあっても割れる。{Gravity}の間は働かない。",
  },
  rockyhelmet: {
    en: "Whoever hits the holder with a contact attack loses 1/6 of its maximum HP. In a multi-hit attack, every hit counts. It adds up with Abilities such as Rough Skin.",
    pt: "Quem atinge o portador com um ataque de contato perde 1/6 do HP máximo. Em um ataque múltiplo, cada acerto conta. Acumula com habilidades como Rough Skin.",
    ja: "接触技で攻撃してきた相手は、最大HPの1/6を失う。連続攻撃は1回ごとに数える。{Rough Skin}のような特性とも重なる。",
  },
  redcard: {
    en: "When an attack hits the holder and it doesn't faint, the attacker is swapped for a random teammate, and the item is used up. The attacker loses its stat stages by leaving.",
    pt: "Quando um ataque atinge quem o segura e ele não desmaia, o atacante é trocado por um colega de time aleatório, e o item é gasto. Ao sair, o atacante perde os estágios de atributo.",
    ja: "攻撃を受けてひんしにならなければ、攻撃した相手をランダムに選ばれた手持ちのポケモンと交代させて、なくなる。交代した相手の能力ランクはもとに戻る。",
  },
  ejectbutton: {
    en: "When an attack hits the holder and it doesn't faint, it switches out at once for a teammate you choose, and the item is used up. If the holder hadn't moved yet, it loses its move.",
    pt: "Quando um ataque atinge quem o segura e ele não desmaia, ele é trocado na hora por um colega de time que você escolhe, e o item é gasto. Se ainda não tinha agido, perde o golpe do turno.",
    ja: "攻撃を受けてひんしにならなければ、選んだ手持ちのポケモンとすぐに交代して、なくなる。まだ動いていなければ、そのターンの技は出せない。",
  },
  shedshell: {
    en: "The holder can always choose to switch out, even under Mean Look, a binding move, or an Ability such as Shadow Tag. It isn't used up.",
    pt: "Quem o segura sempre pode escolher sair de campo, mesmo sob Mean Look, um golpe que prende ou uma habilidade como Shadow Tag. Não é gasto.",
    ja: "{Mean Look}、バインド技、{Shadow Tag}のような特性を受けていても、いつでも交代できる。なくならない。",
  },
  mentalherb: {
    en: "As soon as the holder is affected by Attract, Disable, Encore, Heal Block, Taunt, or Torment, it gets rid of all of them at once. It works once.",
    pt: "Assim que quem o segura é afetado por Attract, Disable, Encore, Heal Block, Taunt ou Torment, ele se livra de todos de uma vez. Funciona uma vez.",
    ja: "{Attract}、{Disable}、{Encore}、{Heal Block}、{Taunt}、{Torment}のどれかを受けると、すぐにまとめて治す。1回だけ使える。",
  },
  whiteherb: {
    en: "As soon as any of the holder's stats is lowered, all the lowered ones go back to 0, and the raised ones stay. It also undoes what its own moves take, such as Close Combat, and Intimidate. It works once.",
    pt: "Assim que algum atributo de quem o segura é reduzido, todos os reduzidos voltam a 0, e os aumentados ficam. Também desfaz o que os próprios golpes tiram, como Close Combat, e Intimidate. Funciona uma vez.",
    ja: "能力ランクが下がるとすぐに、下がった能力をすべて0に戻す。上がっている能力はそのまま残る。{Close Combat}のように自分の技で下がった分や、{Intimidate}で下がった分も戻す。1回だけ使える。",
  },
  mirrorherb: {
    en: "When an opponent raises its own stats, the holder raises the same ones by the same number of stages, and the item is used up.",
    pt: "Quando um oponente aumenta os próprios atributos, quem o segura aumenta os mesmos, no mesmo número de estágios, e o item é gasto.",
    ja: "相手の能力ランクが上がると、同じ能力を同じ段階だけ上げて、なくなる。",
  },
  adrenalineorb: {
    en: "Raises the holder's Speed by 1 stage (1.5×) when it is hit by Intimidate, even if an Ability stops its Attack from dropping. It works once.",
    pt: "Aumenta a Velocidade de quem o segura em 1 estágio (1,5×) quando ele sofre Intimidate, mesmo que uma habilidade impeça o Ataque de cair. Funciona uma vez.",
    ja: "{Intimidate}を受けると、素早さが1段階（1.5倍）上がる。特性で攻撃が下がらなかったときも働く。1回だけ使える。",
  },
  weaknesspolicy: {
    en: "When a super effective attack hits the holder and it doesn't faint, its Attack and Special Attack go up by 2 stages (2×). Attacks with fixed damage don't trigger it, nor does one that hits a substitute. It works once.",
    pt: "Quando um ataque supereficaz atinge quem o segura e ele não desmaia, o Ataque e o Ataque Especial aumentam 2 estágios (2×). Ataques de dano fixo não o ativam, nem um que atinja um substituto. Funciona uma vez.",
    ja: "効果ばつぐんの攻撃を受けてひんしにならなければ、攻撃と特攻が2段階（2倍）上がる。ダメージが決まっている技や、みがわりが受けた攻撃では働かない。1回だけ使える。",
  },
};

/** The note in every language, or nothing for an item nobody wrote about yet. */
export function itemNote(id, item) {
  return item.megaStone ? MEGA_STONE : (NOTES[id] ?? null);
}
