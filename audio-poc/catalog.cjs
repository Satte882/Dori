"use strict";
const items=[require("./duet.cjs"),
  {
    "id": "calm",
    "price": 899,
    "style": "rose",
    "seconds": [
      20,
      25,
      30,
      30,
      25,
      20
    ],
    "de": {
      "title": "Closer · Ruhe & Nähe",
      "description": "Ruhiger, geführter Test für zwei Personen. Neutrale Beispielinhalte.",
      "A": [
        "Mache es dir bequem. Atme ruhig und lasse den Alltag hinter dir.",
        "Schau dein Gegenüber an. Nimm dir Zeit.",
        "Überlege dir, was du an eurem Zusammensein besonders schätzt.",
        "Teile diesen Gedanken mit deinem Gegenüber, wenn du möchtest.",
        "Höre aufmerksam zu. Es gibt keine richtige oder falsche Antwort.",
        "Nehmt euch gemeinsam einen Moment Zeit. Der Test ist nun beendet."
      ],
      "B": [
        "Mache es dir bequem. Atme ruhig und lasse den Alltag hinter dir.",
        "Schau dein Gegenüber an. Nimm dir Zeit.",
        "Überlege dir, welcher gemeinsame Moment dir in Erinnerung geblieben ist.",
        "Höre aufmerksam zu, ohne etwas erwidern zu müssen.",
        "Teile deine Erinnerung, wenn du möchtest.",
        "Nehmt euch gemeinsam einen Moment Zeit. Der Test ist nun beendet."
      ]
    },
    "en": {
      "title": "Closer · Calm & connection",
      "description": "A calm guided test for two people. Neutral sample content.",
      "A": [
        "Get comfortable. Breathe slowly and leave the day behind.",
        "Look at your partner. Take your time.",
        "Think of something you appreciate about your time together.",
        "Share that thought if you wish.",
        "Listen attentively. There is no right or wrong answer.",
        "Take a quiet moment together. The test is complete."
      ],
      "B": [
        "Get comfortable. Breathe slowly and leave the day behind.",
        "Look at your partner. Take your time.",
        "Think of a shared moment you remember fondly.",
        "Listen attentively without needing to respond.",
        "Share your memory if you wish.",
        "Take a quiet moment together. The test is complete."
      ]
    },
    "pl": {
      "title": "Closer · Spokój i bliskość",
      "description": "Spokojny test z przewodnikiem dla dwóch osób. Neutralne treści próbne.",
      "A": [
        "Usiądź wygodnie. Oddychaj spokojnie i zostaw codzienność za sobą.",
        "Spójrz na drugą osobę. Nie spiesz się.",
        "Pomyśl, co szczególnie cenisz w waszym wspólnym czasie.",
        "Podziel się tą myślą, jeśli chcesz.",
        "Słuchaj uważnie. Nie ma dobrej ani złej odpowiedzi.",
        "Spędźcie razem spokojną chwilę. Test zakończony."
      ],
      "B": [
        "Usiądź wygodnie. Oddychaj spokojnie i zostaw codzienność za sobą.",
        "Spójrz na drugą osobę. Nie spiesz się.",
        "Przypomnij sobie miłą wspólną chwilę.",
        "Słuchaj uważnie, nie musisz odpowiadać.",
        "Podziel się wspomnieniem, jeśli chcesz.",
        "Spędźcie razem spokojną chwilę. Test zakończony."
      ]
    }
  },
  {
    "id": "play",
    "price": 899,
    "style": "violet",
    "seconds": [
      15,
      20,
      20,
      25,
      20,
      15
    ],
    "de": {
      "title": "Closer · Spielerisch",
      "description": "Abwechslungsreiche Rollenwechsel und kleine gemeinsame Aufgaben. Neutrale Beispielinhalte.",
      "A": [
        "Willkommen. Heute geht es um einen kleinen gemeinsamen Test.",
        "Denke dir eine Farbe aus. Verrate sie noch nicht.",
        "Versuche die Farbe deines Gegenübers zu erraten.",
        "Nennt euch jeweils ein Wort, das euch zum Lachen bringt.",
        "Überlege dir eine kleine gemeinsame Unternehmung.",
        "Vergleicht eure Ideen. Der Test ist beendet."
      ],
      "B": [
        "Willkommen. Heute geht es um einen kleinen gemeinsamen Test.",
        "Denke dir eine Farbe aus. Verrate sie noch nicht.",
        "Verrate deine Farbe und rate danach die andere.",
        "Nennt euch jeweils ein Wort, das euch zum Lachen bringt.",
        "Überlege dir eine kleine Überraschung für einen gemeinsamen Nachmittag.",
        "Vergleicht eure Ideen. Der Test ist beendet."
      ]
    },
    "en": {
      "title": "Closer · Playful",
      "description": "Varied role changes and small shared activities. Neutral sample content.",
      "A": [
        "Welcome. This is a short shared test.",
        "Think of a color. Keep it secret for now.",
        "Try to guess your partner's color.",
        "Each say a word that makes you laugh.",
        "Think of a small activity to do together.",
        "Compare your ideas. The test is complete."
      ],
      "B": [
        "Welcome. This is a short shared test.",
        "Think of a color. Keep it secret for now.",
        "Reveal your color, then guess the other one.",
        "Each say a word that makes you laugh.",
        "Think of a small surprise for an afternoon together.",
        "Compare your ideas. The test is complete."
      ]
    },
    "pl": {
      "title": "Closer · Zabawa",
      "description": "Zmiany ról i małe wspólne zadania. Neutralne treści próbne.",
      "A": [
        "Witaj. To krótki wspólny test.",
        "Pomyśl o kolorze. Na razie go nie zdradzaj.",
        "Spróbuj odgadnąć kolor drugiej osoby.",
        "Powiedzcie po jednym słowie, które was rozśmiesza.",
        "Pomyśl o małym wspólnym zajęciu.",
        "Porównajcie pomysły. Test zakończony."
      ],
      "B": [
        "Witaj. To krótki wspólny test.",
        "Pomyśl o kolorze. Na razie go nie zdradzaj.",
        "Zdradź swój kolor, a potem odgadnij drugi.",
        "Powiedzcie po jednym słowie, które was rozśmiesza.",
        "Pomyśl o małej niespodziance na wspólne popołudnie.",
        "Porównajcie pomysły. Test zakończony."
      ]
    }
  }
,
  {
    "id": "demo",
    "price": 299,
    "style": "rose",
    "seconds": [
      8,
      12,
      10,
      8
    ],
    "de": {
      "title": "Synchronisationstest",
      "description": "Vier kurze Ansagen zum Testen der getrennten Audiokanäle.",
      "A": [
        "Person A. Zeige mit der Hand die Zahl eins.",
        "Person A. Sage das Wort Blau.",
        "Person A. Warte auf die Bestätigung.",
        "Person A. Der Test ist abgeschlossen."
      ],
      "B": [
        "Person B. Zeige mit der Hand die Zahl zwei.",
        "Person B. Sage das Wort Grün.",
        "Person B. Bestätige, wenn du bereit bist.",
        "Person B. Der Test ist abgeschlossen."
      ]
    },
    "en": {
      "title": "Sync test",
      "description": "Four short prompts to test the separate audio channels.",
      "A": [
        "Person A. Show the number one with your hand.",
        "Person A. Say the word blue.",
        "Person A. Wait for confirmation.",
        "Person A. The test is complete."
      ],
      "B": [
        "Person B. Show the number two with your hand.",
        "Person B. Say the word green.",
        "Person B. Confirm when you are ready.",
        "Person B. The test is complete."
      ]
    },
    "pl": {
      "title": "Test synchronizacji",
      "description": "Cztery krótkie komunikaty do testowania oddzielnych kanałów audio.",
      "A": [
        "Osoba A. Pokaż dłonią liczbę jeden.",
        "Osoba A. Powiedz słowo niebieski.",
        "Osoba A. Poczekaj na potwierdzenie.",
        "Osoba A. Test zakończony."
      ],
      "B": [
        "Osoba B. Pokaż dłonią liczbę dwa.",
        "Osoba B. Powiedz słowo zielony.",
        "Osoba B. Potwierdź gotowość.",
        "Osoba B. Test zakończony."
      ]
    }
  },
  {
    "id": "rhythm",
    "price": 499,
    "style": "violet",
    "seconds": [
      10,
      15,
      10
    ],
    "de": {
      "title": "Rhythmus & Rollen",
      "description": "Ein Rollenwechsel mit variablen Zeitintervallen.",
      "A": [
        "Person A. Zähle leise bis drei.",
        "Person A. Warte auf die Bestätigung.",
        "Person A. Bestätige, wenn du bereit bist."
      ],
      "B": [
        "Person B. Höre auf die nächste Ansage.",
        "Person B. Zähle leise bis fünf.",
        "Person B. Bestätige, wenn du bereit bist."
      ]
    },
    "en": {
      "title": "Rhythm & roles",
      "description": "A role change with variable time intervals.",
      "A": [
        "Person A. Count quietly to three.",
        "Person A. Wait for confirmation.",
        "Person A. Confirm when you are ready."
      ],
      "B": [
        "Person B. Listen for the next prompt.",
        "Person B. Count quietly to five.",
        "Person B. Confirm when you are ready."
      ]
    },
    "pl": {
      "title": "Rytm i role",
      "description": "Zmiana ról z różnymi odstępami czasowymi.",
      "A": [
        "Osoba A. Policz cicho do trzech.",
        "Osoba A. Poczekaj na potwierdzenie.",
        "Osoba A. Potwierdź gotowość."
      ],
      "B": [
        "Osoba B. Poczekaj na kolejny komunikat.",
        "Osoba B. Policz cicho do pięciu.",
        "Osoba B. Potwierdź gotowość."
      ]
    }
  },
  {
    "id": "tempo",
    "price": 399,
    "style": "teal",
    "seconds": [
      8,
      15,
      20,
      10
    ],
    "de": {
      "title": "Tempo & Pausen",
      "description": "Test für unterschiedliche Geschwindigkeiten und gemeinsame Pausen.",
      "A": [
        "Person A. Hebe eine Hand.",
        "Person A. Zähle bis drei.",
        "Person A. Warte in Ruhe.",
        "Person A. Beende den Test."
      ],
      "B": [
        "Person B. Hebe beide Hände.",
        "Person B. Zähle bis fünf.",
        "Person B. Bestätige erst, wenn du bereit bist.",
        "Person B. Beende den Test."
      ]
    },
    "en": {
      "title": "Tempo & pauses",
      "description": "Test different speeds and shared pauses.",
      "A": [
        "Person A. Raise one hand.",
        "Person A. Count to three.",
        "Person A. Wait quietly.",
        "Person A. Finish the test."
      ],
      "B": [
        "Person B. Raise both hands.",
        "Person B. Count to five.",
        "Person B. Confirm only when ready.",
        "Person B. Finish the test."
      ]
    },
    "pl": {
      "title": "Tempo i przerwy",
      "description": "Test różnego tempa i wspólnych przerw.",
      "A": [
        "Osoba A. Podnieś jedną rękę.",
        "Osoba A. Policz do trzech.",
        "Osoba A. Poczekaj spokojnie.",
        "Osoba A. Zakończ test."
      ],
      "B": [
        "Osoba B. Podnieś obie ręce.",
        "Osoba B. Policz do pięciu.",
        "Osoba B. Potwierdź, gdy będziesz gotowy.",
        "Osoba B. Zakończ test."
      ]
    }
  }
];
const langs=["de","en","pl"];const locale=l=>langs.includes(l)?l:"de";const byId=id=>items.find(x=>x.id===id);
function list(l){l=locale(l);return items.map(x=>({id:x.id,price:x.price,currency:"EUR",style:x.style,title:x[l].title,description:x[l].description,steps:x.seconds.length,seconds:x.seconds.reduce((a,b)=>a+b,0)}))}
module.exports={items,locale,byId,list};
