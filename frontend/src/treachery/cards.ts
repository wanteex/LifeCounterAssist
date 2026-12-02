// Generated from https://mtgtreachery.net/rules/oracle/treachery-cards.json (TRD set, 62 identity cards).
// French text translated for this app. Unveil / Undercover / Leader reminder paragraphs are shown separately.
import type { TreacheryRole } from '../api/types'

export interface TreacheryCard {
  id: number
  role: TreacheryRole
  rarity: 'U' | 'R' | 'M' | 'S'
  /** Card page anchor on mtgtreachery.net. */
  anchor: string
  artist: string
  /** Unveil cost (English wording), null for face-up Leaders. */
  unveil: string | null
  /** Unveil cost in French. */
  unveilFr: string | null
  /** Undercover: unveil only once another identity was revealed or the Leader was attacked. */
  undercover: boolean
  en: { name: string; text: string[] }
  fr: { name: string; text: string[] }
}

export const CARDS: TreacheryCard[] = [
  {
    "id": 1,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-Ætherist",
    "artist": "Roggles (Rogie Custodio) @ DeviantArt",
    "unveil": "{3}",
    "unveilFr": "{3}",
    "undercover": true,
    "en": {
      "name": "The Ætherist",
      "text": [
        "When The Ætherist is unveiled, counter target spell. At the beginning of target player’s next main phase, they gain life and add an amount of {C} equal to that spell’s mana value."
      ]
    },
    "fr": {
      "name": "L'Éthériste",
      "text": [
        "Quand L'Éthériste est révélé, contrecarrez le sort ciblé. Au début de la prochaine phase principale du joueur ciblé, il gagne un nombre de points de vie et ajoute une quantité de {C} égaux à la valeur de mana de ce sort."
      ]
    }
  },
  {
    "id": 2,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-augur",
    "artist": "lorlandchain (Chen Wei) @ DeviantArt",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": true,
    "en": {
      "name": "The Augur",
      "text": [
        "When The Augur is unveiled, target player shuffles, scries X, then exiles the top card of their library. They gain life equal to twice that card’s mana value, then they may cast it without paying its mana cost."
      ]
    },
    "fr": {
      "name": "L'Augure",
      "text": [
        "Quand L'Augure est révélé, le joueur ciblé mélange sa bibliothèque, regarde les X cartes du dessus (regard X), puis exile la carte du dessus de sa bibliothèque. Il gagne un nombre de points de vie égal à deux fois la valeur de mana de cette carte, puis il peut la lancer sans payer son coût de mana."
      ]
    }
  },
  {
    "id": 3,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-bodyguard",
    "artist": "Hokunin (Prokopii Osipov) @ DeviantArt",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": true,
    "en": {
      "name": "The Bodyguard",
      "text": [
        "When The Bodyguard is unveiled, until your next turn, prevent all damage that would be dealt to target player and each creature and planeswalker they control."
      ]
    },
    "fr": {
      "name": "Le Garde du corps",
      "text": [
        "Quand Le Garde du corps est révélé, jusqu'à votre prochain tour, prévenez toutes les blessures qui seraient infligées au joueur ciblé et à chaque créature et planeswalker qu'il contrôle."
      ]
    }
  },
  {
    "id": 4,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-cathar",
    "artist": "akizhao @ DeviantArt",
    "unveil": "{5}, Pay 5 life",
    "unveilFr": "{5}, payez 5 points de vie",
    "undercover": true,
    "en": {
      "name": "The Cathar",
      "text": [
        "When The Cathar is unveiled, exile up to three target nonland permanents until you lose the game. (Those permanents return under their owners’ control.)"
      ]
    },
    "fr": {
      "name": "Le Cathare",
      "text": [
        "Quand Le Cathare est révélé, exilez jusqu'à trois permanents non-terrain ciblés jusqu'à ce que vous perdiez la partie. (Ces permanents reviennent alors sous le contrôle de leur propriétaire.)"
      ]
    }
  },
  {
    "id": 5,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-cryomancer",
    "artist": "OPOA @ Pinterest",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": true,
    "en": {
      "name": "The Cryomancer",
      "text": [
        "When The Cryomancer is unveiled, tap X target permanents and remove them from combat. If it’s your turn, distribute X stun counters among any number of those permanents. (If a permanent with a stun counter would become untapped, remove one from it instead.)"
      ]
    },
    "fr": {
      "name": "Le Cryomancien",
      "text": [
        "Quand Le Cryomancien est révélé, engagez X permanents ciblés et retirez-les du combat. Si c'est votre tour, répartissez X marqueurs « étourdissement » entre autant de ces permanents que vous voulez. (Si un permanent avec un marqueur « étourdissement » devait se dégager, retirez-en un à la place.)"
      ]
    }
  },
  {
    "id": 6,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-flickering-mage",
    "artist": "Zolaida (Lisa Buijteweg) @ DeviantArt",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": true,
    "en": {
      "name": "The Flickering Mage",
      "text": [
        "When The Flickering Mage is unveiled, exile up to four target nonland permanents. Return those cards to the battlefield tapped under their owner’s control at the beginning of the next end step."
      ]
    },
    "fr": {
      "name": "Le Mage vacillant",
      "text": [
        "Quand Le Mage vacillant est révélé, exilez jusqu'à quatre permanents non-terrain ciblés. Renvoyez ces cartes sur le champ de bataille engagées sous le contrôle de leur propriétaire au début de la prochaine étape de fin."
      ]
    }
  },
  {
    "id": 7,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-golem",
    "artist": "Michael Phillippi @ DeviantArt",
    "unveil": "{6}",
    "unveilFr": "{6}",
    "undercover": true,
    "en": {
      "name": "The Golem",
      "text": [
        "When The Golem is unveiled, target Leader player loses 6 life and you gain 6 life.",
        "Leader players have hexproof and can’t be attacked. (Until you lose the game.)"
      ]
    },
    "fr": {
      "name": "Le Golem",
      "text": [
        "Quand Le Golem est révélé, le joueur Leader ciblé perd 6 points de vie et vous gagnez 6 points de vie.",
        "Les joueurs Leader ont la défense talismanique et ne peuvent pas être attaqués. (Jusqu'à ce que vous perdiez la partie.)"
      ]
    }
  },
  {
    "id": 8,
    "role": "Guardian",
    "rarity": "M",
    "anchor": "the-great-martyr",
    "artist": "Jason Engle @ DeviantArt",
    "unveil": "{2}",
    "unveilFr": "{2}",
    "undercover": true,
    "en": {
      "name": "The Great Martyr",
      "text": [
        "When The Great Martyr is unveiled, until end of turn, if a source an opponent controls would deal damage to a Leader player, that damage is dealt to you instead. The same is true for losing life, discarding cards and sacrificing permanents. Whenever you are dealt damage or lose life this way, draw half that many cards, rounded up. Whenever you discard a card or sacrifice a permanent this way, you gain 2life."
      ]
    },
    "fr": {
      "name": "Le Grand Martyr",
      "text": [
        "Quand Le Grand Martyr est révélé, jusqu'à la fin du tour, si une source qu'un adversaire contrôle devait infliger des blessures à un joueur Leader, ces blessures vous sont infligées à la place. Il en va de même pour les pertes de points de vie, les défausses et les sacrifices de permanents. Chaque fois que des blessures vous sont infligées ou que vous perdez des points de vie de cette manière, piochez la moitié de ce nombre de cartes, arrondie au supérieur. Chaque fois que vous vous défaussez d'une carte ou sacrifiez un permanent de cette manière, vous gagnez 2 points de vie."
      ]
    }
  },
  {
    "id": 9,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-immortal",
    "artist": "malisaa @ DeviantArt",
    "unveil": "{3}",
    "unveilFr": "{3}",
    "undercover": true,
    "en": {
      "name": "The Immortal",
      "text": [
        "When The Immortal is unveiled, up to one target player gains 15 life and up to one target player shuffles their graveyard into their library."
      ]
    },
    "fr": {
      "name": "L'Immortel",
      "text": [
        "Quand L'Immortel est révélé, jusqu'à un joueur ciblé gagne 15 points de vie et jusqu'à un joueur ciblé mélange son cimetière dans sa bibliothèque."
      ]
    }
  },
  {
    "id": 10,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-inquisitor",
    "artist": "Asahisuperdry @ DeviantArt",
    "unveil": "{X}{1}",
    "unveilFr": "{X}{1}",
    "undercover": true,
    "en": {
      "name": "The Inquisitor",
      "text": [
        "When The Inquisitor is unveiled, choose X other target players. They each reveal their hand. For each of those players, choose a card from their graveyard or hand and exile it."
      ]
    },
    "fr": {
      "name": "L'Inquisiteur",
      "text": [
        "Quand L'Inquisiteur est révélé, choisissez X autres joueurs ciblés. Chacun d'eux révèle sa main. Pour chacun de ces joueurs, choisissez une carte de son cimetière ou de sa main et exilez-la."
      ]
    }
  },
  {
    "id": 11,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-marshal",
    "artist": "Diego Gisbert Llorens @ DeviantArt",
    "unveil": "{X}{4}",
    "unveilFr": "{X}{4}",
    "undercover": true,
    "en": {
      "name": "The Marshal",
      "text": [
        "When The Marshal is unveiled, choose a color and a creature type. Target player creates X plus four 1/1 creature tokens of the chosen color and type. If X is 3 or more, destroy all other creatures."
      ]
    },
    "fr": {
      "name": "Le Maréchal",
      "text": [
        "Quand Le Maréchal est révélé, choisissez une couleur et un type de créature. Le joueur ciblé crée X plus quatre jetons de créature 1/1 de la couleur et du type choisis. Si X est supérieur ou égal à 3, détruisez toutes les autres créatures."
      ]
    }
  },
  {
    "id": 12,
    "role": "Guardian",
    "rarity": "U",
    "anchor": "the-mirror-maestra",
    "artist": "Anne Stokes",
    "unveil": "{X}{X}{2}",
    "unveilFr": "{X}{X}{2}",
    "undercover": true,
    "en": {
      "name": "The Mirror Maestra",
      "text": [
        "When The Mirror Maestra is unveiled, choose a player and X target permanents. For each of those permanents, that player creates a token that’s a copy of it."
      ]
    },
    "fr": {
      "name": "La Maestra des miroirs",
      "text": [
        "Quand La Maestra des miroirs est révélée, choisissez un joueur et X permanents ciblés. Pour chacun de ces permanents, ce joueur crée un jeton qui est une copie de ce permanent."
      ]
    }
  },
  {
    "id": 13,
    "role": "Guardian",
    "rarity": "M",
    "anchor": "the-oracle",
    "artist": "GENZOMAN (Gonzalo Ordóñez Arias) @ DeviantArt",
    "unveil": "{2}",
    "unveilFr": "{2}",
    "undercover": true,
    "en": {
      "name": "The Oracle",
      "text": [
        "When The Oracle is unveiled, until end of turn, Leader players have protection from everything and their life totals can’t change. (They can’t be targeted, dealt damage, or enchanted by anything and their life totals can’t change.)"
      ]
    },
    "fr": {
      "name": "L'Oracle",
      "text": [
        "Quand L'Oracle est révélé, jusqu'à la fin du tour, les joueurs Leader ont la protection contre tout et leur total de points de vie ne peut pas changer. (Ils ne peuvent pas être ciblés, subir de blessures ni être enchantés par quoi que ce soit, et leur total de points de vie ne peut pas changer.)"
      ]
    }
  },
  {
    "id": 14,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-quellmaster",
    "artist": "Kekai @ CGHUB",
    "unveil": "{9}. This cost is reduced by {1} for each creature controlled by non-Leader players",
    "unveilFr": "{9}, réduit de {1} pour chaque créature contrôlée par les joueurs non-Leader",
    "undercover": true,
    "en": {
      "name": "The Quellmaster",
      "text": [
        "When The Quellmaster is unveiled, tap all creatures controlled by non-Leader players and put a stun counter on each of them. (If a permanent with a stun counter would become untapped, remove one from it instead.)"
      ]
    },
    "fr": {
      "name": "Le Maître de l'apaisement",
      "text": [
        "Quand Le Maître de l'apaisement est révélé, engagez toutes les créatures contrôlées par les joueurs non-Leader et mettez un marqueur « étourdissement » sur chacune d'elles. (Si un permanent avec un marqueur « étourdissement » devait se dégager, retirez-en un à la place.)"
      ]
    }
  },
  {
    "id": 15,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-spellsnatcher",
    "artist": "bpsola (Bryan Marvin P. Sola) @ DeviantArt",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": true,
    "en": {
      "name": "The Spellsnatcher",
      "text": [
        "When The Spellsnatcher is unveiled, counter target spell. If that spell is countered this way, exile it instead of putting it into its owner’s graveyard. You may cast that card without paying its mana cost for as long as it remains exiled."
      ]
    },
    "fr": {
      "name": "Le Voleur de sorts",
      "text": [
        "Quand Le Voleur de sorts est révélé, contrecarrez le sort ciblé. Si ce sort est contrecarré de cette manière, exilez-le au lieu de le mettre dans le cimetière de son propriétaire. Vous pouvez lancer cette carte sans payer son coût de mana tant qu'elle reste exilée."
      ]
    }
  },
  {
    "id": 16,
    "role": "Guardian",
    "rarity": "R",
    "anchor": "the-summoner",
    "artist": "Kevin Glint @ ArtStation",
    "unveil": "{X}{Y}. X and Y can’t be 0",
    "unveilFr": "{X}{Y} (X et Y ne peuvent pas être égaux à 0)",
    "undercover": true,
    "en": {
      "name": "The Summoner",
      "text": [
        "When The Summoner is unveiled, target player creates X 0/0 colorless Shapeshifter creature tokens with changeling and reach. Put Y +1/+1 counters on each of them."
      ]
    },
    "fr": {
      "name": "L'Invocateur",
      "text": [
        "Quand L'Invocateur est révélé, le joueur ciblé crée X jetons de créature 0/0 incolore Changeforme avec changelin et portée. Mettez Y marqueurs +1/+1 sur chacun d'eux."
      ]
    }
  },
  {
    "id": 17,
    "role": "Guardian",
    "rarity": "M",
    "anchor": "the-supplier",
    "artist": "Kieran Yanner",
    "unveil": "Discard a nonland card",
    "unveilFr": "Défaussez-vous d'une carte non-terrain",
    "undercover": true,
    "en": {
      "name": "The Supplier",
      "text": [
        "When The Supplier is unveiled, you get {m}{m}{m}{m}{m}{m} (six gem counters).",
        "{1}, Pay {m}: Target player chooses a card from their graveyard or an exiled card they own and puts it into their library third from the top.",
        "{2}, Pay {m}{m}: Target player reveals the top seven cards of their library. They put two of them into their hand and the rest on the bottom of their library in a random order."
      ]
    },
    "fr": {
      "name": "Le Fournisseur",
      "text": [
        "Quand Le Fournisseur est révélé, vous obtenez six marqueurs « gemme ».",
        "{1}, retirez un marqueur « gemme » : Le joueur ciblé choisit une carte de son cimetière ou une carte exilée qu'il possède et la met dans sa bibliothèque en troisième position à partir du dessus.",
        "{2}, retirez deux marqueurs « gemme » : Le joueur ciblé révèle les sept cartes du dessus de sa bibliothèque. Il en met deux dans sa main et le reste au-dessous de sa bibliothèque dans un ordre aléatoire."
      ]
    }
  },
  {
    "id": 18,
    "role": "Guardian",
    "rarity": "M",
    "anchor": "the-warlock",
    "artist": "Hokunin (Prokopii Osipov) @ DeviantArt",
    "unveil": "{3}",
    "unveilFr": "{3}",
    "undercover": true,
    "en": {
      "name": "The Warlock",
      "text": [
        "When The Warlock is unveiled, end the phase if it isn’t the ending phase. (Exile all spells and abilities on the stack. Remove all creatures from combat. Then, the active player begins their next phase.)"
      ]
    },
    "fr": {
      "name": "L'Occultiste",
      "text": [
        "Quand L'Occultiste est révélé, terminez la phase si ce n'est pas la phase de fin. (Exilez tous les sorts et capacités sur la pile. Retirez toutes les créatures du combat. Le joueur actif commence ensuite sa phase suivante.)"
      ]
    }
  },
  {
    "id": 19,
    "role": "Traitor",
    "rarity": "U",
    "anchor": "the-banisher",
    "artist": "Astri Lohne @ ArtStation",
    "unveil": "{7}",
    "unveilFr": "{7}",
    "undercover": false,
    "en": {
      "name": "The Banisher",
      "text": [
        "When The Banisher is unveiled, exile any number of target creatures. Draw a card for each nontoken creature exiled this way."
      ]
    },
    "fr": {
      "name": "Le Banisseur",
      "text": [
        "Quand Le Banisseur est révélé, exilez autant de créatures ciblées que vous voulez. Piochez une carte pour chaque créature non-jeton exilée de cette manière."
      ]
    }
  },
  {
    "id": 20,
    "role": "Traitor",
    "rarity": "R",
    "anchor": "the-cleaner",
    "artist": "Snook-8 @ DeviantArt",
    "unveil": "{8}",
    "unveilFr": "{8}",
    "undercover": false,
    "en": {
      "name": "The Cleaner",
      "text": [
        "When The Cleaner is unveiled, if it’s your turn, exile all nonland permanents you don’t control and all opponents’ graveyards."
      ]
    },
    "fr": {
      "name": "Le Nettoyeur",
      "text": [
        "Quand Le Nettoyeur est révélé, si c'est votre tour, exilez tous les permanents non-terrain que vous ne contrôlez pas et tous les cimetières de vos adversaires."
      ]
    }
  },
  {
    "id": 21,
    "role": "Traitor",
    "rarity": "M",
    "anchor": "the-ferryman",
    "artist": "Andrew Hou",
    "unveil": "{1}",
    "unveilFr": "{1}",
    "undercover": false,
    "en": {
      "name": "The Ferryman",
      "text": [
        "When The Ferryman is unveiled, choose target permanent. When that permanent is put into a graveyard this turn, return another card that shares a card type with it from that graveyard to the battlefield under your control.",
        "{3}: Turn The Ferryman face down. Activate only during your turn and only once each turn."
      ]
    },
    "fr": {
      "name": "Le Passeur",
      "text": [
        "Quand Le Passeur est révélé, choisissez un permanent ciblé. Quand ce permanent est mis dans un cimetière ce tour-ci, renvoyez une autre carte de ce cimetière qui a un type de carte en commun avec lui sur le champ de bataille sous votre contrôle.",
        "{3} : Retournez Le Passeur face cachée. N'activez cette capacité que pendant votre tour et qu'une seule fois par tour."
      ]
    }
  },
  {
    "id": 22,
    "role": "Traitor",
    "rarity": "U",
    "anchor": "the-gatekeeper",
    "artist": "Pierluigi Abbondanza @ DeviantArt",
    "unveil": "{3}",
    "unveilFr": "{3}",
    "undercover": false,
    "en": {
      "name": "The Gatekeeper",
      "text": [
        "When The Gatekeeper is unveiled, create Cerberus, a legendary 4/8 black and red Demon Dog creature token with menace, double strike, trample, and lifelink.",
        "{2}: Turn The Gatekeeper face down."
      ]
    },
    "fr": {
      "name": "Le Portier",
      "text": [
        "Quand Le Portier est révélé, créez Cerbère, un jeton de créature légendaire 4/8 noir et rouge Démon et Chien avec la menace, la double initiative, le piétinement et le lien de vie.",
        "{2} : Retournez Le Portier face cachée."
      ]
    }
  },
  {
    "id": 23,
    "role": "Traitor",
    "rarity": "U",
    "anchor": "the-grenadier",
    "artist": "Kekai @ CGHUB",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": false,
    "en": {
      "name": "The Grenadier",
      "text": [
        "When The Grenadier is unveiled, create X plus three colorless artifact tokens named Explosive.",
        "{1}, Sacrifice a token named Explosive: Choose one —",
        "• Destroy target nonland permanent.",
        "• Target player loses 3 life."
      ]
    },
    "fr": {
      "name": "Le Grenadier",
      "text": [
        "Quand Le Grenadier est révélé, créez X plus trois jetons d'artefact incolores appelés Explosif.",
        "{1}, sacrifiez un jeton appelé Explosif : Choisissez l'un —",
        "• Détruisez le permanent non-terrain ciblé.",
        "• Le joueur ciblé perd 3 points de vie."
      ]
    }
  },
  {
    "id": 24,
    "role": "Traitor",
    "rarity": "M",
    "anchor": "he-who-comes-to-save-the-day",
    "artist": "Kekai @ CGHUB",
    "unveil": "{2}",
    "unveilFr": "{2}",
    "undercover": false,
    "en": {
      "name": "He Who Comes To Save The Day",
      "text": [
        "When He Who Comes To Save The Day is unveiled, the next time target player would lose the game this turn, instead they shuffle their hand, their graveyard, and all permanents they own into their library, then they draw twelve cards and their life total becomes 12. Then that player puts any number of permanent cards with mana value 4 or less from their hand onto the battlefield."
      ]
    },
    "fr": {
      "name": "Celui qui vient sauver la mise",
      "text": [
        "Quand Celui qui vient sauver la mise est révélé, la prochaine fois que le joueur ciblé devrait perdre la partie ce tour-ci, à la place, il mélange sa main, son cimetière et tous les permanents qu'il possède dans sa bibliothèque, puis il pioche douze cartes et son total de points de vie devient 12. Ce joueur met ensuite sur le champ de bataille depuis sa main autant de cartes de permanent de valeur de mana inférieure ou égale à 4 qu'il le souhaite."
      ]
    }
  },
  {
    "id": 25,
    "role": "Traitor",
    "rarity": "S",
    "anchor": "the-metamorph",
    "artist": "Myrmirada (Anna Verhoog) @ DeviantArt",
    "unveil": "Pay 8 life, Discard a card",
    "unveilFr": "Payez 8 points de vie, défaussez-vous d'une carte",
    "undercover": false,
    "en": {
      "name": "The Metamorph",
      "text": [
        "When The Metamorph is unveiled, until end of turn, as an opponent loses the game, you may remove The Metamorph from the game. If you do, gain control of that player’s identity card and turn it face down if it isn’t a Leader."
      ]
    },
    "fr": {
      "name": "Le Métamorphe",
      "text": [
        "Quand Le Métamorphe est révélé, jusqu'à la fin du tour, alors qu'un adversaire perd la partie, vous pouvez retirer Le Métamorphe de la partie. Si vous faites ainsi, acquérez le contrôle de la carte d'identité de ce joueur et retournez-la face cachée si ce n'est pas un Leader."
      ]
    }
  },
  {
    "id": 26,
    "role": "Traitor",
    "rarity": "U",
    "anchor": "the-oneiromancer",
    "artist": "Hamsterfly (Viktor Titov) @ DeviantArt",
    "unveil": "{X}{X}",
    "unveilFr": "{X}{X}",
    "undercover": false,
    "en": {
      "name": "The Oneiromancer",
      "text": [
        "When The Oneiromancer is unveiled, exile the top X cards of each player’s library face down.",
        "You may look at cards exiled with The Oneiromancer.",
        "Once each turn, you may cast a spell among cards exiled with The Oneiromancer without paying its mana cost. When you do, exile the top card of target player’s library face down."
      ]
    },
    "fr": {
      "name": "L'Oniromancien",
      "text": [
        "Quand L'Oniromancien est révélé, exilez face cachée les X cartes du dessus de la bibliothèque de chaque joueur.",
        "Vous pouvez regarder les cartes exilées avec L'Oniromancien.",
        "Une fois par tour, vous pouvez lancer un sort parmi les cartes exilées avec L'Oniromancien sans payer son coût de mana. Quand vous faites ainsi, exilez face cachée la carte du dessus de la bibliothèque du joueur ciblé."
      ]
    }
  },
  {
    "id": 27,
    "role": "Traitor",
    "rarity": "S",
    "anchor": "the-puppet-master",
    "artist": "fuuryoku (Thom Scott) @ DeviantArt",
    "unveil": "{6}",
    "unveilFr": "{6}",
    "undercover": false,
    "en": {
      "name": "The Puppet Master",
      "text": [
        "When The Puppet Master is unveiled, redistribute control of any number of other identity cards. Then turn face down each of those cards that isn’t a Leader. (Each player must control one identity card.)",
        "You may look at face-down identity cards you don’t control any time.",
        "At the beginning of your end step, draw two cards."
      ]
    },
    "fr": {
      "name": "Le Marionnettiste",
      "text": [
        "Quand Le Marionnettiste est révélé, redistribuez le contrôle d'autant d'autres cartes d'identité que vous voulez. Retournez ensuite face cachée chacune de ces cartes qui n'est pas un Leader. (Chaque joueur doit contrôler une carte d'identité.)",
        "Vous pouvez regarder à tout moment les cartes d'identité face cachée que vous ne contrôlez pas.",
        "Au début de votre étape de fin, piochez deux cartes."
      ]
    }
  },
  {
    "id": 28,
    "role": "Traitor",
    "rarity": "R",
    "anchor": "the-reflector",
    "artist": "LeeJJ (Jon Lee) @ DeviantArt",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The Reflector",
      "text": [
        "When The Reflector is unveiled, gain control of target ability, instant, or sorcery spell. You may choose new targets for it. Then copy that spell or ability for each opponent. You may choose new targets for the copies."
      ]
    },
    "fr": {
      "name": "Le Réflecteur",
      "text": [
        "Quand Le Réflecteur est révélé, acquérez le contrôle de la capacité, du sort d'éphémère ou du sort de rituel ciblé. Vous pouvez choisir de nouvelles cibles pour lui. Copiez ensuite ce sort ou cette capacité pour chaque adversaire. Vous pouvez choisir de nouvelles cibles pour les copies."
      ]
    }
  },
  {
    "id": 29,
    "role": "Traitor",
    "rarity": "R",
    "anchor": "the-time-bender",
    "artist": "Bob Khel",
    "unveil": "{6}",
    "unveilFr": "{6}",
    "undercover": false,
    "en": {
      "name": "The Time Bender",
      "text": [
        "When The Time Bender is unveiled, choose two —",
        "• Each player shuffles their hand and graveyard into their library, thendraws seven cards.",
        "• Take an extra turn after this one.",
        "• End the turn."
      ]
    },
    "fr": {
      "name": "Le Plieur de temps",
      "text": [
        "Quand Le Plieur de temps est révélé, choisissez deux —",
        "• Chaque joueur mélange sa main et son cimetière dans sa bibliothèque, puis pioche sept cartes.",
        "• Jouez un tour supplémentaire après celui-ci.",
        "• Terminez le tour."
      ]
    }
  },
  {
    "id": 30,
    "role": "Traitor",
    "rarity": "S",
    "anchor": "the-treacherous-masochist",
    "artist": "Roman Baramzin @ ArtStation",
    "unveil": "{0}",
    "unveilFr": "{0}",
    "undercover": false,
    "en": {
      "name": "The Treacherous Masochist",
      "text": [
        "If you would be the first player to lose the game, or tied for first, instead you win the game. (You still win the game if you are the last player standing.)",
        "As long as no player has lost the game, spells and abilities you control can’t cause you to lose the game, and you can’t pay life."
      ]
    },
    "fr": {
      "name": "Le Masochiste perfide",
      "text": [
        "Si vous deviez être le premier joueur à perdre la partie, ou à égalité avec d'autres pour la première place, vous gagnez la partie à la place. (Vous gagnez toujours la partie si vous êtes le dernier joueur en vie.)",
        "Tant qu'aucun joueur n'a perdu la partie, les sorts et les capacités que vous contrôlez ne peuvent pas vous faire perdre la partie, et vous ne pouvez pas payer de points de vie."
      ]
    }
  },
  {
    "id": 31,
    "role": "Traitor",
    "rarity": "S",
    "anchor": "the-wearer-of-masks",
    "artist": "moonxels (David Demaret) @ DeviantArt",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": false,
    "en": {
      "name": "The Wearer of Masks",
      "text": [
        "As The Wearer of Masks is unveiled, reveal up to X non-Leader identity cards at random from outside the game. You may choose one of them. If you do, until The Wearer of Masks is turned face down, it becomes a copy of that card, except it’s a Traitor. (It loses all other identity types.)"
      ]
    },
    "fr": {
      "name": "Le Porteur de masques",
      "text": [
        "Alors que Le Porteur de masques est révélé, révélez au hasard jusqu'à X cartes d'identité non-Leader depuis l'extérieur de la partie. Vous pouvez choisir l'une d'entre elles. Si vous faites ainsi, jusqu'à ce que Le Porteur de masques soit retourné face cachée, il devient une copie de cette carte, mais c'est un Traître. (Il perd tous ses autres types d'identité.)"
      ]
    }
  },
  {
    "id": 32,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-ambitious-queen",
    "artist": "88grzes (Grzegorz Rutkowski) @ DeviantArt",
    "unveil": "Pay 1 life, Exile a nonland card from your hand",
    "unveilFr": "Payez 1 point de vie, exilez de votre main une carte non-terrain",
    "undercover": false,
    "en": {
      "name": "The Ambitious Queen",
      "text": [
        "When The Ambitious Queen is unveiled, counter target noncreature spell."
      ]
    },
    "fr": {
      "name": "La Reine ambitieuse",
      "text": [
        "Quand La Reine ambitieuse est révélée, contrecarrez le sort non-créature ciblé."
      ]
    }
  },
  {
    "id": 33,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-beastmaster",
    "artist": "Smolin (Nick Avallone) @ DeviantArt",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": false,
    "en": {
      "name": "The Beastmaster",
      "text": [
        "When The Beastmaster is unveiled, up to two target players each create two 4/4 red and green Beast creature tokens with trample."
      ]
    },
    "fr": {
      "name": "Le Maître des bêtes",
      "text": [
        "Quand Le Maître des bêtes est révélé, jusqu'à deux joueurs ciblés créent chacun deux jetons de créature 4/4 rouge et vert Bête avec le piétinement."
      ]
    }
  },
  {
    "id": 34,
    "role": "Assassin",
    "rarity": "M",
    "anchor": "the-bio-engineer",
    "artist": "Ushihachi",
    "unveil": "Sacrifice a nontoken permanent",
    "unveilFr": "Sacrifiez un permanent non-jeton",
    "undercover": false,
    "en": {
      "name": "The Bio-Engineer",
      "text": [
        "When The Bio-Engineer is unveiled, you get {a}{a}{a}{a}{a}{a} (six nut counters).",
        "{1}, Pay {a}: Put a +1/+1 counter on target creature. That creature becomes an artifact in addition to its other types.",
        "{2}, Pay {a}{a}: Gain control of target artifact."
      ]
    },
    "fr": {
      "name": "Le Bio-ingénieur",
      "text": [
        "Quand Le Bio-ingénieur est révélé, vous obtenez six marqueurs « écrou ».",
        "{1}, retirez un marqueur « écrou » : Mettez un marqueur +1/+1 sur la créature ciblée. Cette créature devient un artefact en plus de ses autres types.",
        "{2}, retirez deux marqueurs « écrou » : Acquérez le contrôle de l'artefact ciblé."
      ]
    }
  },
  {
    "id": 35,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-chaos-wielder",
    "artist": "ericbraddock @ DeviantArt",
    "unveil": "{2}",
    "unveilFr": "{2}",
    "undercover": false,
    "en": {
      "name": "The Chaos Wielder",
      "text": [
        "When The Chaos Wielder is unveiled, choose a card type. Until end of turn, spells you cast of the chosen type have cascade."
      ]
    },
    "fr": {
      "name": "Le Manieur de chaos",
      "text": [
        "Quand Le Manieur de chaos est révélé, choisissez un type de carte. Jusqu'à la fin du tour, les sorts du type choisi que vous lancez ont la cascade."
      ]
    }
  },
  {
    "id": 36,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-corpse-snatcher",
    "artist": "rk post",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": false,
    "en": {
      "name": "The Corpse Snatcher",
      "text": [
        "When The Corpse Snatcher is unveiled, each player mills two cards. When one or more cards are milled this way, put a creature card from a graveyard onto the battlefield under target player’s control. That creature is a black Zombie in addition to its other colors and types."
      ]
    },
    "fr": {
      "name": "Le Voleur de cadavres",
      "text": [
        "Quand Le Voleur de cadavres est révélé, chaque joueur meule deux cartes. Quand une ou plusieurs cartes sont meulées de cette manière, mettez une carte de créature d'un cimetière sur le champ de bataille sous le contrôle du joueur ciblé. Cette créature est un Zombie noir en plus de ses autres couleurs et types."
      ]
    }
  },
  {
    "id": 37,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-demon",
    "artist": "KipcaHT @ DeviantArt",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": false,
    "en": {
      "name": "The Demon",
      "text": [
        "When The Demon is unveiled, target player searches their library for a card, puts that card into their hand, then shuffles."
      ]
    },
    "fr": {
      "name": "Le Démon",
      "text": [
        "Quand Le Démon est révélé, le joueur ciblé cherche une carte dans sa bibliothèque, la met dans sa main, puis mélange."
      ]
    }
  },
  {
    "id": 38,
    "role": "Assassin",
    "rarity": "M",
    "anchor": "the-depths-caller",
    "artist": "Gerald Brom",
    "unveil": "{X}{3}",
    "unveilFr": "{X}{3}",
    "undercover": false,
    "en": {
      "name": "The Depths Caller",
      "text": [
        "When The Depths Caller is unveiled, choose a permanent type and tap any number of untapped permanents of that type you control. Search your library for a card of the chosen type with mana value no more than X plus the number of permanents tapped this way, put it onto the battlefield tapped, then shuffle."
      ]
    },
    "fr": {
      "name": "L'Appeleur des abysses",
      "text": [
        "Quand L'Appeleur des abysses est révélé, choisissez un type de permanent et engagez autant de permanents dégagés de ce type que vous contrôlez que vous le souhaitez. Cherchez dans votre bibliothèque une carte du type choisi dont la valeur de mana est inférieure ou égale à X plus le nombre de permanents engagés de cette manière, mettez-la sur le champ de bataille engagée, puis mélangez."
      ]
    }
  },
  {
    "id": 39,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-madwoman",
    "artist": "Anna Ignatieva",
    "unveil": "{4}",
    "unveilFr": "{4}",
    "undercover": false,
    "en": {
      "name": "The Madwoman",
      "text": [
        "When The Madwoman is unveiled, tap up to two target creatures. Each of those creatures deals damage equal to its power to its controller. Prevent all combat damage that would be dealt to and dealt by those creatures this turn."
      ]
    },
    "fr": {
      "name": "La Folle",
      "text": [
        "Quand La Folle est révélée, engagez jusqu'à deux créatures ciblées. Chacune de ces créatures inflige à son contrôleur un nombre de blessures égal à sa force. Prévenez toutes les blessures de combat qui devraient être infligées à ces créatures et par elles ce tour-ci."
      ]
    }
  },
  {
    "id": 40,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-necromancer",
    "artist": "Athayar (Nicolas Vallée) @ DeviantArt",
    "unveil": "{6}",
    "unveilFr": "{6}",
    "undercover": false,
    "en": {
      "name": "The Necromancer",
      "text": [
        "When The Necromancer is unveiled, if it’s your turn, for each player, you may put up to one target creature card from that player’s graveyard onto the battlefield under your control."
      ]
    },
    "fr": {
      "name": "Le Nécromancien",
      "text": [
        "Quand Le Nécromancien est révélé, si c'est votre tour, pour chaque joueur, vous pouvez mettre sur le champ de bataille sous votre contrôle jusqu'à une carte de créature ciblée du cimetière de ce joueur."
      ]
    }
  },
  {
    "id": 41,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-physician",
    "artist": "gameriuxlt @ DeviantArt",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": false,
    "en": {
      "name": "The Physician",
      "text": [
        "When The Physician is unveiled, any number of target players each get twice X plus four rad counters. (At the beginning of those player’s precombat main phase, if they have any rad counters, they mill that many cards. For each nonland card milled this way, they lose 1 life and a rad counter.)"
      ]
    },
    "fr": {
      "name": "Le Médecin",
      "text": [
        "Quand Le Médecin est révélé, autant de joueurs ciblés que vous voulez obtiennent chacun deux fois X plus quatre marqueurs « rad ». (Au début de la phase principale précombat de ces joueurs, s'ils ont des marqueurs « rad », ils meulent autant de cartes. Pour chaque carte non-terrain meulée de cette manière, ils perdent 1 point de vie et un marqueur « rad ».)"
      ]
    }
  },
  {
    "id": 42,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-pyromancer",
    "artist": "Andantonius (Jon Neimeister) @ DeviantArt",
    "unveil": "{6}",
    "unveilFr": "{6}",
    "undercover": false,
    "en": {
      "name": "The Pyromancer",
      "text": [
        "When The Pyromancer is unveiled, if it’s your turn, it deals 6 damage to target player and each creature and planeswalker they control. If a creature is dealt damage this way, it loses indestructible until end of turn."
      ]
    },
    "fr": {
      "name": "Le Pyromancien",
      "text": [
        "Quand Le Pyromancien est révélé, si c'est votre tour, il inflige 6 blessures au joueur ciblé et à chaque créature et planeswalker qu'il contrôle. Si une créature subit des blessures de cette manière, elle perd l'indestructibilité jusqu'à la fin du tour."
      ]
    }
  },
  {
    "id": 43,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-rebel-general",
    "artist": "larbesta @ DeviantArt",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The Rebel General",
      "text": [
        "When The Rebel General is unveiled, if it’s your turn, for each non-Leader player, gain control of up to one target permanent that player controls until end of turn. Untap those permanents. They gain haste until end of turn."
      ]
    },
    "fr": {
      "name": "Le Général rebelle",
      "text": [
        "Quand Le Général rebelle est révélé, si c'est votre tour, pour chaque joueur non-Leader, acquérez le contrôle de jusqu'à un permanent ciblé que ce joueur contrôle jusqu'à la fin du tour. Dégagez ces permanents. Ils acquièrent la célérité jusqu'à la fin du tour."
      ]
    }
  },
  {
    "id": 44,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-seer",
    "artist": "DM7 (Martin MeKenzie) @ DeviantArt",
    "unveil": "{X}",
    "unveilFr": "{X}",
    "undercover": false,
    "en": {
      "name": "The Seer",
      "text": [
        "When The Seer is unveiled, shuffle, then scry X. Reveal the top card of your library and put it into your hand. When you reveal a nonland card this way, The Seer deals damage equal to twice that card’s mana value to any target."
      ]
    },
    "fr": {
      "name": "Le Voyant",
      "text": [
        "Quand Le Voyant est révélé, mélangez, puis regard X. Révélez la carte du dessus de votre bibliothèque et mettez-la dans votre main. Quand vous révélez une carte non-terrain de cette manière, Le Voyant inflige un nombre de blessures égal à deux fois la valeur de mana de cette carte à n'importe quelle cible."
      ]
    }
  },
  {
    "id": 45,
    "role": "Assassin",
    "rarity": "M",
    "anchor": "the-shapeshifting-slayer",
    "artist": "Matjosh (Andrius Matijosius) @ DeviantArt",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The Shapeshifting Slayer",
      "text": [
        "When The Shapeshifting Slayer is unveiled, if it’s your turn, choose a creature on the battlefield or a creature card in any zone other than a player’s hand or library. Create a token that’s a copy of it. That token gains menace, trample, and haste."
      ]
    },
    "fr": {
      "name": "Le Tueur métamorphe",
      "text": [
        "Quand Le Tueur métamorphe est révélé, si c'est votre tour, choisissez une créature sur le champ de bataille ou une carte de créature dans n'importe quelle zone autre que la main ou la bibliothèque d'un joueur. Créez un jeton qui est une copie de celle-ci. Ce jeton acquiert la menace, le piétinement et la célérité."
      ]
    }
  },
  {
    "id": 46,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-sigil-mage",
    "artist": "Peter Orullian",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The Sigil Mage",
      "text": [
        "When The Sigil Mage is unveiled, you may cast up to two target instant or sorcery cards from graveyards without paying their mana costs."
      ]
    },
    "fr": {
      "name": "Le Mage des sceaux",
      "text": [
        "Quand Le Mage des sceaux est révélé, vous pouvez lancer jusqu'à deux cartes d'éphémère ou de rituel ciblées depuis des cimetières sans payer leur coût de mana."
      ]
    }
  },
  {
    "id": 47,
    "role": "Assassin",
    "rarity": "U",
    "anchor": "the-sorceress",
    "artist": "Bluefley (Marc Brunet)",
    "unveil": "{3}",
    "unveilFr": "{3}",
    "undercover": false,
    "en": {
      "name": "The Sorceress",
      "text": [
        "When The Sorceress is unveiled, you may choose new targets for target instant or sorcery spell. Then copy that spell. You may choose new targets for the copy."
      ]
    },
    "fr": {
      "name": "La Sorcière",
      "text": [
        "Quand La Sorcière est révélée, vous pouvez choisir de nouvelles cibles pour le sort d'éphémère ou de rituel ciblé. Copiez ensuite ce sort. Vous pouvez choisir de nouvelles cibles pour la copie."
      ]
    }
  },
  {
    "id": 48,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-villain",
    "artist": "sbraithwaite @ DeviantArt",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The Villain",
      "text": [
        "When The Villain is unveiled, if it’s your turn, target opponent faces a villainous choice — They sacrifice half the nonland permanents they control, rounded up, or they lose half their life, rounded up. At the beginning of your next upkeep, they face that choice an additional time. (They can make the same or different choices.)"
      ]
    },
    "fr": {
      "name": "Le Méchant",
      "text": [
        "Quand Le Méchant est révélé, si c'est votre tour, l'adversaire ciblé fait face à un choix machiavélique : il sacrifie la moitié des permanents non-terrain qu'il contrôle, arrondie au supérieur, ou il perd la moitié de ses points de vie, arrondie au supérieur. Au début de votre prochain entretien, il fait face à ce choix une fois de plus. (Il peut faire le même choix ou un choix différent.)"
      ]
    }
  },
  {
    "id": 49,
    "role": "Assassin",
    "rarity": "R",
    "anchor": "the-war-shaman",
    "artist": "Bob Khel @ DeviantArt",
    "unveil": "{5}",
    "unveilFr": "{5}",
    "undercover": false,
    "en": {
      "name": "The War Shaman",
      "text": [
        "When The War Shaman is unveiled, destroy up to two target nonland permanents. If none of them were creatures, create an X/X red Elemental creature token, where X is the total mana value of the permanents destroyed this way."
      ]
    },
    "fr": {
      "name": "Le Chaman de guerre",
      "text": [
        "Quand Le Chaman de guerre est révélé, détruisez jusqu'à deux permanents non-terrain ciblés. Si aucun d'eux n'était une créature, créez un jeton de créature X/X rouge Élémental, X étant la valeur de mana totale des permanents détruits de cette manière."
      ]
    }
  },
  {
    "id": 50,
    "role": "Leader",
    "rarity": "U",
    "anchor": "the-blood-empress",
    "artist": "rkpost",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Blood Empress",
      "text": [
        "Whenever one or more creatures your opponents control leave the battlefield, choose two. This ability triggers only once each turn.",
        "• Create a 0/1 black Thrull creature token.",
        "• Create two Blood tokens.",
        "• Tap or untap target permanent.",
        "• Target opponent loses 2 life and you gain 2life."
      ]
    },
    "fr": {
      "name": "L'Impératrice de sang",
      "text": [
        "Chaque fois qu'une ou plusieurs créatures que vos adversaires contrôlent quittent le champ de bataille, choisissez deux. Cette capacité ne se déclenche qu'une seule fois par tour.",
        "• Créez un jeton de créature 0/1 noire Thrull.",
        "• Créez deux jetons Sang.",
        "• Engagez ou dégagez le permanent ciblé.",
        "• L'adversaire ciblé perd 2 points de vie et vous gagnez 2 points de vie."
      ]
    }
  },
  {
    "id": 51,
    "role": "Leader",
    "rarity": "M",
    "anchor": "the-chaos-bringer",
    "artist": "One Vox",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Chaos Bringer",
      "text": [
        "At the beginning of your end step, roll a six-sided die, then roll again for each player who has lost the game.",
        "1 — Create a 0/1 white Goat creature token.",
        "2 or 3 — Scry X, where X is the result.",
        "4 or 5 — Create your choice of a Clue token, a Food token, or a Treasure token.",
        "6 — Create a Clue token, a Food token, and a Treasure token."
      ]
    },
    "fr": {
      "name": "Le Porteur de chaos",
      "text": [
        "Au début de votre étape de fin, lancez un dé à six faces, puis relancez-le pour chaque joueur qui a perdu la partie.",
        "1 — Créez un jeton de créature 0/1 blanche Chèvre.",
        "2 ou 3 — Regard X, X étant le résultat.",
        "4 ou 5 — Créez, à votre choix, un jeton Indice, un jeton Nourriture ou un jeton Trésor.",
        "6 — Créez un jeton Indice, un jeton Nourriture et un jeton Trésor."
      ]
    }
  },
  {
    "id": 52,
    "role": "Leader",
    "rarity": "R",
    "anchor": "the-corrupted-regent",
    "artist": "ArchLimit (Leo Li) @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Corrupted Regent",
      "text": [
        "At the beginning of your draw step, you may draw an additional card. If you do, choose a card in your hand drawn this turn. Pay 3 life or put that card on top of your library."
      ]
    },
    "fr": {
      "name": "Le Régent corrompu",
      "text": [
        "Au début de votre étape de pioche, vous pouvez piocher une carte supplémentaire. Si vous faites ainsi, choisissez une carte de votre main piochée ce tour-ci. Payez 3 points de vie ou mettez cette carte au-dessus de votre bibliothèque."
      ]
    }
  },
  {
    "id": 53,
    "role": "Leader",
    "rarity": "M",
    "anchor": "the-debt-collector",
    "artist": "Grafitart @ CGHUB",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Debt Collector",
      "text": [
        "At the beginning of your upkeep, each player loses 1 life for each debt counter among identity cards they control. You gain life equal to the life lost this way.",
        "At the beginning of your end step, target player other than you draws a card and puts a debt counter on an identity card they control.",
        "Whenever a player loses the game, draw a card for each debt counter among identity cards they controlled."
      ]
    },
    "fr": {
      "name": "Le Collecteur de dettes",
      "text": [
        "Au début de votre entretien, chaque joueur perd 1 point de vie pour chaque marqueur « dette » parmi les cartes d'identité qu'il contrôle. Vous gagnez autant de points de vie que de points de vie perdus de cette manière.",
        "Au début de votre étape de fin, le joueur ciblé autre que vous pioche une carte et met un marqueur « dette » sur une carte d'identité qu'il contrôle.",
        "Chaque fois qu'un joueur perd la partie, piochez une carte pour chaque marqueur « dette » parmi les cartes d'identité qu'il contrôlait."
      ]
    }
  },
  {
    "id": 54,
    "role": "Leader",
    "rarity": "M",
    "anchor": "the-gathering",
    "artist": "HarryBuddhaPalm (Justin Reed) @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Gathering",
      "text": [
        "At the beginning of your upkeep, you may choose one that hasn’t been chosen —",
        "• White — Create four 1/1 white Soldier creature tokens.",
        "• Blue — Scry 4, then draw two cards.",
        "• Black — Return target creature card from your graveyard to the battlefield.",
        "• Red — The Gathering deals 4 damage divided as you choose among any number of targets.",
        "• Green — Destroy target noncreature permanent."
      ]
    },
    "fr": {
      "name": "Le Rassemblement",
      "text": [
        "Au début de votre entretien, vous pouvez choisir un mode qui n'a pas encore été choisi —",
        "• Blanc — Créez quatre jetons de créature 1/1 blanche Soldat.",
        "• Bleu — Regard 4, puis piochez deux cartes.",
        "• Noir — Renvoyez la carte de créature ciblée de votre cimetière sur le champ de bataille.",
        "• Rouge — Le Rassemblement inflige 4 blessures réparties comme vous le souhaitez entre n'importe quel nombre de cibles.",
        "• Vert — Détruisez le permanent non-créature ciblé."
      ]
    }
  },
  {
    "id": 55,
    "role": "Leader",
    "rarity": "U",
    "anchor": "her-seedborn-highness",
    "artist": "Jason Engle @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "Her Seedborn Highness",
      "text": [
        "Start the game with a number of seed counters on Her Seedborn Highness equal to the number of players.",
        "{2}, Remove a seed counter from Her Seedborn Highness: Untap all permanents you control. Activate only once each turn."
      ]
    },
    "fr": {
      "name": "Son Altesse née de la graine",
      "text": [
        "Commencez la partie avec un nombre de marqueurs « graine » sur Son Altesse née de la graine égal au nombre de joueurs.",
        "{2}, retirez un marqueur « graine » de Son Altesse née de la graine : Dégagez tous les permanents que vous contrôlez. N'activez cette capacité qu'une seule fois par tour."
      ]
    }
  },
  {
    "id": 56,
    "role": "Leader",
    "rarity": "M",
    "anchor": "his-beloved-majesty",
    "artist": "Armandeo @ Terminally Incoherent",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "His Beloved Majesty",
      "text": [
        "At the beginning of your upkeep, starting with the next player in turn order, each non-Leader player may choose a nonenchantment, nontoken permanent they control and draw a card. For each player who does, gain control of that permanent and untap it. If no one does, you draw a card."
      ]
    },
    "fr": {
      "name": "Sa Majesté bien-aimée",
      "text": [
        "Au début de votre entretien, en commençant par le joueur suivant dans l'ordre du tour, chaque joueur non-Leader peut choisir un permanent non-enchantement et non-jeton qu'il contrôle et piocher une carte. Pour chaque joueur qui fait ainsi, acquérez le contrôle de ce permanent et dégagez-le. Si personne ne fait ainsi, vous piochez une carte."
      ]
    }
  },
  {
    "id": 57,
    "role": "Leader",
    "rarity": "R",
    "anchor": "the-king-over-the-scrapyard",
    "artist": "Ralph Horsley @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The King over the Scrapyard",
      "text": [
        "Whenever a creature you control dies, if it was attacking or blocking, create a Junk token or a Treasure token. (A Junk token is an artifact with “{T}, Sacrifice this token: Exile the top card of your library. You may play that card this turn. Activate only as a sorcery.”)",
        "Whenever a spell or ability an opponent controls causes a nontoken permanent you control to leave the battlefield, create a Junk token and a Treasure token."
      ]
    },
    "fr": {
      "name": "Le Roi de la casse",
      "text": [
        "Chaque fois qu'une créature que vous contrôlez meurt, si elle attaquait ou bloquait, créez un jeton Bric-à-brac ou un jeton Trésor. (Un jeton Bric-à-brac est un artefact avec « {T}, sacrifiez ce jeton : Exilez la carte du dessus de votre bibliothèque. Vous pouvez jouer cette carte ce tour-ci. N'activez qu'en tant que rituel. »)",
        "Chaque fois qu'un sort ou une capacité qu'un adversaire contrôle fait quitter le champ de bataille à un permanent non-jeton que vous contrôlez, créez un jeton Bric-à-brac et un jeton Trésor."
      ]
    }
  },
  {
    "id": 58,
    "role": "Leader",
    "rarity": "M",
    "anchor": "the-lich-queen",
    "artist": "DavidBlac @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Lich Queen",
      "text": [
        "Start the game with a number of grave counters on The Lich Queen equal to the number of players.",
        "At the beginning of your upkeep, surveil 1.",
        "Remove a grave counter from The Lich Queen: You may play target card from your graveyard this turn. If an instant or sorcery spell cast this way would be put into your graveyard, exile it instead. If it’s a permanent card, it enters with a finality counter on it. Activate only once each turn."
      ]
    },
    "fr": {
      "name": "La Reine-liche",
      "text": [
        "Commencez la partie avec un nombre de marqueurs « tombe » sur La Reine-liche égal au nombre de joueurs.",
        "Au début de votre entretien, surveillez 1.",
        "Retirez un marqueur « tombe » de La Reine-liche : Vous pouvez jouer la carte ciblée de votre cimetière ce tour-ci. Si un sort d'éphémère ou de rituel lancé de cette manière devait être mis dans votre cimetière, exilez-le à la place. Si c'est une carte de permanent, elle arrive avec un marqueur « finalité » sur elle. N'activez cette capacité qu'une seule fois par tour."
      ]
    }
  },
  {
    "id": 59,
    "role": "Leader",
    "rarity": "U",
    "anchor": "the-old-ruler",
    "artist": "AnthonyFoti (Tony Foti) @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Old Ruler",
      "text": [
        "Your starting life total is increased by 20.",
        "Your starting hand size and your maximum hand size are each increased by one.",
        "At the beginning of your first upkeep, create a Blood token, a Clue token, a Food token, a Map token, and a Treasure token."
      ]
    },
    "fr": {
      "name": "Le Vieux Souverain",
      "text": [
        "Votre total de points de vie de départ est augmenté de 20.",
        "Votre taille de main de départ et votre taille maximale de main sont chacune augmentées de un.",
        "Au début de votre premier entretien, créez un jeton Sang, un jeton Indice, un jeton Nourriture, un jeton Carte et un jeton Trésor."
      ]
    }
  },
  {
    "id": 60,
    "role": "Leader",
    "rarity": "U",
    "anchor": "the-queen-of-light",
    "artist": "Jason Engle @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Queen of Light",
      "text": [
        "Start the game with a number of purification counters on The Queen of Light equal to half the number of players, rounded down.",
        "{3}, Remove a purification counter from The Queen of Light: Exile a permanent of your choice. (This ability doesn’t target anything. You choose a permanent as it resolves.)"
      ]
    },
    "fr": {
      "name": "La Reine de lumière",
      "text": [
        "Commencez la partie avec un nombre de marqueurs « purification » sur La Reine de lumière égal à la moitié du nombre de joueurs, arrondie à l'inférieur.",
        "{3}, retirez un marqueur « purification » de La Reine de lumière : Exilez un permanent de votre choix. (Cette capacité ne cible rien. Vous choisissez un permanent au moment où elle se résout.)"
      ]
    }
  },
  {
    "id": 61,
    "role": "Leader",
    "rarity": "R",
    "anchor": "the-twin-princesses",
    "artist": "phoenixlu @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Twin Princesses",
      "text": [
        "{2}: Copy target activated or triggered ability you control. You may choose new targets for the copy. Activate only once each turn. (Mana abilities can’t be targeted.)"
      ]
    },
    "fr": {
      "name": "Les Princesses jumelles",
      "text": [
        "{2} : Copiez la capacité activée ou déclenchée ciblée que vous contrôlez. Vous pouvez choisir de nouvelles cibles pour la copie. N'activez cette capacité qu'une seule fois par tour. (Les capacités de mana ne peuvent pas être ciblées.)"
      ]
    }
  },
  {
    "id": 62,
    "role": "Leader",
    "rarity": "U",
    "anchor": "the-void-tyrant",
    "artist": "Grivetart (Bastien Grivet) @ DeviantArt",
    "unveil": null,
    "unveilFr": null,
    "undercover": false,
    "en": {
      "name": "The Void Tyrant",
      "text": [
        "Start the game with a number of void counters on The Void Tyrant equal to half the number of players, rounded down.",
        "{2}, Remove a void counter from The Void Tyrant: Counter target spell or ability from a nonidentity source. (Mana abilities can’t be targeted.)"
      ]
    },
    "fr": {
      "name": "Le Tyran du Néant",
      "text": [
        "Commencez la partie avec un nombre de marqueurs « néant » sur Le Tyran du Néant égal à la moitié du nombre de joueurs, arrondie à l'inférieur.",
        "{2}, retirez un marqueur « néant » du Tyran du Néant : Contrecarrez le sort ou la capacité ciblé issu d'une source qui n'est pas une identité. (Les capacités de mana ne peuvent pas être ciblées.)"
      ]
    }
  }
]

const BY_ID = new Map(CARDS.map((c) => [c.id, c]))

export function cardById(id: number | null | undefined): TreacheryCard | undefined {
  return id == null ? undefined : BY_ID.get(id)
}
