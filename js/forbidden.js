/* Moteur « Mots interdits » : cartes et calcul des points.
   Une carte = « mot : mots interdits », du plus évident au moins évident
   (la version facile ne garde que les trois premiers). */

(() => {
  const DECKS = [
    { key: 'daily', icon: '🏠', label: 'Quotidien', cards: `
Parapluie : averse, mouillé, ouvrir, abriter, temps
Réveil : matin, sonner, dormir, heure, lit
Aspirateur : ménage, poussière, sol, bruit, nettoyer
Miroir : reflet, se regarder, verre, salle de bain, visage
Valise : voyage, vacances, vêtements, avion, roulettes
Clé : porte, serrure, ouvrir, fermer, trousseau
Lunettes : yeux, voir, nez, verres, opticien
Oreiller : tête, lit, dormir, plume, coussin
Embouteillage : voiture, route, bouchon, klaxon, attendre
Anniversaire : gâteau, bougies, cadeau, âge, fête
Mariage : robe, alliance, église, amour, couple
Télécommande : télévision, bouton, chaîne, canapé, zapper
Ascenseur : étage, monter, descendre, escalier, immeuble
Dentifrice : brosse, dents, menthe, tube, bouche
Poubelle : déchets, jeter, sac, ordures, recycler
Mot de passe : code, secret, ordinateur, compte, chiffres
Bébé : enfant, couche, naissance, pleurer, biberon
Coiffeur : cheveux, ciseaux, couper, salon, shampoing
Lessive : linge, machine, laver, propre, vêtements
Facteur : lettre, courrier, poste, boîte, vélo
Téléphone : appeler, portable, écran, numéro, sonner
Chaussette : pied, chaussure, paire, laine, trou
Bougie : flamme, cire, allumer, anniversaire, souffler
Voisin : maison, à côté, immeuble, bruit, palier
Vacances : été, travail, repos, partir, plage
Pyjama : dormir, nuit, lit, vêtement, coucher
Photo : appareil, image, sourire, selfie, album
École : élève, professeur, classe, apprendre, cartable
Argent : payer, banque, billet, pièce, riche
Déménagement : carton, maison, camion, meubles, changer` },
    { key: 'food', icon: '🍕', label: 'À table', cards: `
Pizza : Italie, fromage, tomate, four, part
Croissant : boulangerie, beurre, petit-déjeuner, viennoiserie, lune
Chocolat : cacao, noir, tablette, Pâques, sucré
Raclette : fromage, fondu, pommes de terre, hiver, charcuterie
Crêpe : Chandeleur, Bretagne, pâte, sucre, sauter
Banane : jaune, fruit, singe, éplucher, peau
Café : boire, tasse, matin, noir, machine
Fraise : rouge, fruit, chantilly, été, tarte
Sushi : Japon, poisson, riz, cru, baguettes
Œuf : poule, coquille, jaune, omelette, Pâques
Baguette : pain, boulanger, France, croûte, tradition
Glace : froid, cornet, boule, vanille, été
Oignon : pleurer, éplucher, légume, couper, soupe
Champagne : bulles, bouteille, fête, bouchon, Nouvel An
Ketchup : rouge, tomate, frites, sauce, hamburger
Popcorn : cinéma, maïs, éclater, sucré, film
Escargot : coquille, lent, ail, beurre, bave
Miel : abeille, ruche, sucré, ours, pot
Couscous : semoule, merguez, Maroc, légumes, bouillon
Citron : jaune, acide, jus, agrume, tequila
Frites : pommes de terre, Belgique, huile, sel, hamburger
Huître : mer, perle, coquille, Noël, citron
Camembert : fromage, Normandie, sentir, rond, lait
Vin : rouge, raisin, bouteille, verre, alcool
Barbecue : grillade, viande, charbon, été, saucisse
Restaurant : manger, serveur, menu, addition, chef
Pique-nique : nappe, herbe, sandwich, panier, dehors
Carotte : orange, lapin, légume, râpée, bonhomme de neige
Ratatouille : légumes, courgette, rat, Provence, aubergine
Galette des rois : fève, couronne, janvier, frangipane, part` },
    { key: 'nature', icon: '🦊', label: 'Animaux et nature', cards: `
Éléphant : trompe, gros, Afrique, gris, défenses
Girafe : cou, long, taches, Afrique, haut
Pingouin : banquise, froid, noir et blanc, oiseau, pôle
Requin : dents, mer, aileron, dangereux, poisson
Papillon : chenille, ailes, voler, couleurs, insecte
Abeille : miel, piquer, ruche, fleur, jaune
Chat : miauler, animal, souris, moustaches, ronronner
Araignée : toile, pattes, peur, insecte, mygale
Kangourou : Australie, poche, sauter, boxe, bébé
Moustique : piquer, sang, été, insecte, bouton
Loup : meute, hurler, chaperon rouge, chien, lune
Coq : poule, matin, chanter, France, ferme
Tortue : lente, carapace, lièvre, salade, vieille
Dinosaure : disparu, préhistoire, météorite, géant, T-Rex
Licorne : cheval, front, arc-en-ciel, imaginaire, magique
Caméléon : couleur, changer, langue, lézard, se cacher
Arc-en-ciel : pluie, soleil, couleurs, sept, après
Volcan : lave, éruption, montagne, cratère, feu
Neige : blanc, hiver, froid, flocon, ski
Orage : éclair, tonnerre, pluie, foudre, peur
Lune : nuit, ciel, étoile, Armstrong, pleine
Forêt : arbres, bois, promenade, champignons, loup
Cactus : piquer, désert, plante, épines, eau
Tournesol : fleur, jaune, soleil, huile, Van Gogh
Marmotte : dormir, montagne, hiverner, siffler, chocolat
Vache : lait, ferme, meuh, herbe, fromage
Hérisson : piquants, boule, route, jardin, petit
Tremblement de terre : secousse, séisme, bouger, Richter, catastrophe
Désert : sable, chaud, chameau, Sahara, dune
Chauve-souris : nuit, voler, vampire, grotte, tête en bas` },
    { key: 'places', icon: '🗼', label: 'Lieux et voyages', cards: `
Plage : sable, mer, vacances, soleil, serviette
Tour Eiffel : Paris, haute, monument, fer, Gustave
Hôpital : malade, médecin, urgences, infirmière, soigner
Aéroport : avion, voyage, décoller, valise, passeport
Cinéma : film, écran, salle, popcorn, séance
Prison : cellule, barreaux, voleur, gardien, enfermé
Musée : tableau, art, Louvre, visiter, exposition
Piscine : nager, eau, maillot, plongeoir, chlore
Égypte : pyramide, pharaon, Nil, momie, désert
New York : États-Unis, statue de la Liberté, taxi, ville, gratte-ciel
Japon : Tokyo, sushi, manga, Asie, samouraï
Venise : gondole, canal, Italie, carnaval, eau
Mont-Saint-Michel : Normandie, marée, abbaye, Bretagne, île
Château : roi, tour, princesse, Versailles, fort
Phare : mer, lumière, bateau, Bretagne, côte
Cimetière : mort, tombe, enterrer, fleurs, Toussaint
Camping : tente, vacances, caravane, nature, duvet
Métro : Paris, souterrain, station, ticket, rame
Station de ski : neige, montagne, télésiège, piste, hiver
Bibliothèque : livre, lire, silence, emprunter, étagère
Zoo : animaux, cage, lion, visiter, enfants
Marseille : OM, Sud, Vieux-Port, sardine, savon
Fête foraine : manège, barbe à papa, auto-tamponneuse, grande roue, pêche aux canards
Casino : jeu, argent, roulette, Las Vegas, jeton
Passeport : voyage, frontière, identité, photo, pays
Croisière : bateau, mer, paquebot, vacances, escale
Île déserte : seul, mer, naufrage, Robinson, palmier
Autoroute : voiture, vitesse, péage, vacances, aire
Pharmacie : médicament, croix verte, malade, ordonnance, santé
Bretagne : crêpe, région, pluie, cidre, ouest` },
    { key: 'work', icon: '⚽', label: 'Métiers et sports', cards: `
Pompier : feu, camion, rouge, sirène, échelle
Boulanger : pain, baguette, four, farine, croissant
Dentiste : dents, carie, bouche, mal, roulette
Astronaute : espace, fusée, lune, étoiles, Thomas Pesquet
Magicien : lapin, chapeau, tour, baguette, cartes
Policier : arrêter, voleur, menottes, uniforme, loi
Professeur : école, élève, cours, apprendre, classe
Clown : cirque, nez rouge, rire, maquillage, peur
Espion : secret, James Bond, agent, mission, gadget
Agriculteur : ferme, tracteur, champ, vache, blé
Pilote : avion, voiture, course, cockpit, conduire
Arbitre : sifflet, match, carton, football, règles
Football : ballon, but, pied, équipe, Mbappé
Tennis : raquette, balle, filet, Roland-Garros, court
Rugby : ballon ovale, essai, mêlée, plaquer, Toulouse
Judo : kimono, ceinture, Teddy Riner, tatami, combat
Natation : piscine, nager, eau, crawl, maillot
Tour de France : vélo, maillot jaune, juillet, cycliste, étape
Pétanque : boule, cochonnet, Sud, pastis, tirer
Boxe : gants, ring, frapper, combat, K.-O.
Marathon : courir, quarante-deux, kilomètres, long, endurance
Jeux olympiques : médaille, anneaux, flamme, sport, quatre ans
Escalade : grimper, mur, montagne, corde, baudrier
Surf : vague, planche, mer, Biarritz, debout
Yoga : posture, zen, tapis, respirer, souplesse
Danse : musique, bouger, ballet, pas, boîte de nuit
Échecs : roi, plateau, pion, mat, stratégie
Karaoké : chanter, micro, paroles, écran, Japon
Parachute : sauter, avion, tomber, toile, vide
Bricolage : marteau, réparer, outils, perceuse, dimanche` },
    { key: 'pop', icon: '🌟', label: 'Pop culture', cards: `
Harry Potter : sorcier, lunettes, Poudlard, baguette, cicatrice
Titanic : bateau, iceberg, couler, DiCaprio, film
Astérix : Gaulois, Obélix, potion, Romains, moustache
Napoléon : empereur, Waterloo, Corse, petit, Joséphine
Le Père Noël : cadeaux, rouge, barbe, rennes, cheminée
Batman : chauve-souris, Robin, Gotham, héros, Joker
Mickey : souris, Disney, oreilles, Minnie, dessin animé
Super Mario : plombier, Nintendo, moustache, champignon, Luigi
Pikachu : Pokémon, jaune, Sacha, éclair, électrique
Star Wars : Dark Vador, sabre laser, espace, Yoda, Force
James Bond : espion, 007, agent, secret, martini
Johnny Hallyday : chanteur, rock, Allumer le feu, moto, Laeticia
Kylian Mbappé : football, Paris, rapide, buteur, Bleus
La Joconde : tableau, Louvre, Léonard de Vinci, sourire, Mona Lisa
Cléopâtre : Égypte, reine, nez, César, pharaon
Cendrillon : pantoufle, minuit, bal, citrouille, princesse
Pinocchio : nez, mentir, bois, Geppetto, marionnette
Dracula : vampire, sang, dents, Transylvanie, nuit
Barbie : poupée, Ken, rose, blonde, jouet
Lego : briques, construire, jouet, marcher, Danemark
Netflix : série, film, regarder, abonnement, streaming
Instagram : photo, réseau social, stories, influenceur, abonnés
Karim Benzema : football, Real Madrid, Ballon d’or, Lyon, attaquant
Édith Piaf : chanteuse, La Vie en rose, Paris, môme, petite
La Reine des neiges : Elsa, Disney, Olaf, libérée, glace
Le Petit Prince : mouton, rose, renard, Saint-Exupéry, planète
Tintin : Milou, Haddock, reporter, Hergé, bande dessinée
Sherlock Holmes : détective, Watson, pipe, Londres, enquête
Eurovision : chanson, Europe, concours, pays, points
Koh-Lanta : aventurier, île, poteaux, Denis Brogniart, totem` },
  ];
  const MIX = { key: 'mix', icon: '🔀', label: 'Tout mélanger' };

  for (const d of DECKS) {
    d.cards = d.cards.trim().split('\n').map(line => {
      const at = line.indexOf(' : ');
      return { word: line.slice(0, at), forbidden: line.slice(at + 3).split(', ') };
    });
  }

  const getDeck = key => key === MIX.key ? MIX : DECKS.find(d => d.key === key);
  const cardsOf = key => key === MIX.key ? DECKS.flatMap(d => d.cards) : getDeck(key).cards;

  const POINTS = { found: 1, pass: 0, forbidden: -1 };
  const scoreOf = results => results.reduce((sum, r) => sum + POINTS[r.kind], 0);

  const ForbiddenEngine = { DECKS, MIX, getDeck, cardsOf, scoreOf };

  if (typeof self !== 'undefined') self.ForbiddenEngine = ForbiddenEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = ForbiddenEngine;
})();
