"use strict";
function track(title,description,a,b,last) {
  return {title,description,A:[a,a,last],B:[b,b,last]};
}
module.exports={
  id:"duet", price:0, style:"teal", seconds:[8,8,8],
  de:track("Echo","Ein kleines Duett für eure Hände. Beide hören unterschiedliche Klänge. Keine Stimme.",
    "Tippe die drei hellen Töne mit den Fingern nach.","Achte auf die Hände deines Gegenübers und antworte bei deinen drei Tönen.","Tippt die letzten drei Töne gemeinsam. Lasst den Klang ausklingen."),
  en:track("Echo","A little duet for your hands. Two different soundtracks, no speech.",
    "Tap along to the three bright notes.","Watch your partner’s hands and answer with your three notes.","Tap the last three notes together. Let the sound fade."),
  pl:track("Echo","Mały duet na dłonie. Dwie różne ścieżki bez głosu.",
    "Wystukaj palcami trzy jasne dźwięki.","Obserwuj dłonie drugiej osoby i odpowiedz na swoje trzy dźwięki.","Wystukajcie razem ostatnie trzy dźwięki. Pozwólcie im wybrzmieć.")
};
