/* Moteur « Mots interdits » : cartes et calcul des points.
   Une carte = « mot : mots interdits », du plus évident au moins évident
   (la version facile ne garde que les trois premiers).
   Cartes rangées par langue : pour en ajouter une, compléter cards.xx de chaque thème. */

(() => {
  const DECKS = [
    { key: 'daily', icon: '🏠', label: 'Quotidien', cards: { fr: `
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
Déménagement : carton, maison, camion, meubles, changer`, en: `
Umbrella : rain, wet, open, handle, weather
Alarm clock : morning, wake up, ring, sleep, snooze
Vacuum cleaner : dust, floor, carpet, noise, suck
Mirror : reflection, look, glass, bathroom, face
Suitcase : travel, pack, clothes, airport, wheels
Key : lock, door, open, car, ring
Glasses : eyes, see, nose, lenses, read
Pillow : head, bed, sleep, feathers, soft
Traffic jam : cars, road, stuck, honk, slow
Birthday : cake, candles, present, age, party
Wedding : bride, ring, church, dress, marry
Remote control : TV, button, channel, couch, volume
Elevator : up, down, floor, stairs, building
Toothpaste : brush, mint, tube, mouth, white
Trash can : garbage, throw, bag, waste, bin
Password : secret, computer, login, account, letters
Baby : child, diaper, born, cry, bottle
Hairdresser : cut, scissors, salon, shampoo, barber
Laundry : clothes, wash, machine, dry, dirty
Mailman : letter, deliver, box, post office, dog
Phone : call, mobile, screen, number, text
Sock : foot, shoe, pair, wool, hole
Candle : flame, wax, light, birthday, blow
Neighbor : next door, house, street, live, fence
Vacation : summer, travel, beach, work, relax
Pajamas : sleep, night, bed, wear, clothes
Photo : camera, picture, smile, selfie, album
School : student, teacher, learn, class, homework
Money : pay, bank, cash, rich, dollar
Moving day : boxes, house, truck, furniture, new` } },
    { key: 'food', icon: '🍕', label: 'À table', cards: { fr: `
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
Galette des rois : fève, couronne, janvier, frangipane, part`, en: `
Pizza : Italy, cheese, tomato, slice, pepperoni
Croissant : France, bakery, butter, breakfast, pastry
Chocolate : cocoa, sweet, dark, bar, Easter
Peanut butter : jelly, sandwich, spread, jar, nuts
Pancake : breakfast, syrup, flat, flip, stack
Banana : yellow, fruit, monkey, peel, split
Coffee : drink, cup, morning, beans, caffeine
Strawberry : red, fruit, cream, jam, summer
Sushi : Japan, fish, rice, raw, chopsticks
Egg : chicken, shell, yolk, breakfast, omelet
Sandwich : bread, slices, lunch, ham, cheese
Ice cream : cold, cone, scoop, vanilla, summer
Onion : cry, peel, vegetable, rings, layers
Champagne : bubbles, bottle, celebrate, cork, New Year
Ketchup : red, tomato, fries, sauce, bottle
Popcorn : movie, kernel, butter, microwave, snack
Turkey : Thanksgiving, bird, stuffing, gobble, November
Honey : bee, hive, sweet, bear, sticky
Taco : Mexico, shell, Tuesday, beef, salsa
Lemon : yellow, sour, juice, citrus, lime
French fries : potatoes, ketchup, salt, burger, fast food
Lobster : red, sea, claws, expensive, butter
Cheese : milk, mouse, yellow, pizza, France
Wine : red, grapes, bottle, glass, alcohol
Barbecue : grill, meat, summer, backyard, ribs
Restaurant : eat, waiter, menu, chef, table
Picnic : blanket, basket, park, outside, ants
Carrot : orange, rabbit, vegetable, snowman, eyes
Spaghetti : pasta, Italy, meatballs, sauce, long
Donut : hole, glaze, police, round, sugar` } },
    { key: 'nature', icon: '🦊', label: 'Animaux et nature', cards: { fr: `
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
Chauve-souris : nuit, voler, vampire, grotte, tête en bas`, en: `
Elephant : trunk, big, Africa, gray, memory
Giraffe : neck, long, tall, Africa, spots
Penguin : ice, black and white, bird, Antarctica, waddle
Shark : teeth, ocean, fin, Jaws, attack
Butterfly : caterpillar, wings, insect, colorful, cocoon
Bee : honey, sting, hive, buzz, yellow
Cat : meow, pet, mouse, whiskers, purr
Spider : web, eight, legs, scary, insect
Kangaroo : Australia, pouch, jump, hop, boxing
Mosquito : bite, blood, itch, summer, insect
Wolf : pack, howl, moon, dog, wild
Rooster : chicken, morning, crow, farm, male
Turtle : slow, shell, hare, green, ninja
Dinosaur : extinct, Jurassic, T-Rex, fossil, giant
Unicorn : horse, horn, magic, rainbow, myth
Chameleon : color, change, lizard, tongue, hide
Rainbow : colors, sky, sun, seven, gold
Volcano : lava, erupt, mountain, hot, ash
Snow : white, winter, cold, flake, ski
Thunderstorm : lightning, rain, loud, clouds, weather
Moon : night, sky, Armstrong, full, stars
Forest : trees, woods, green, hike, bear
Cactus : desert, plant, spikes, water, green
Sunflower : yellow, seeds, tall, Van Gogh, plant
Squirrel : nuts, tree, tail, acorn, climb
Cow : milk, farm, moo, beef, grass
Skunk : smell, stink, spray, black and white, stripe
Earthquake : shake, ground, Richter, disaster, California
Desert : sand, hot, camel, dry, Sahara
Bat : night, fly, vampire, cave, upside down` } },
    { key: 'places', icon: '🗼', label: 'Lieux et voyages', cards: { fr: `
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
Bretagne : crêpe, région, pluie, cidre, ouest`, en: `
Beach : sand, ocean, sun, swim, towel
Eiffel Tower : Paris, France, tall, monument, iron
Hospital : doctor, nurse, sick, emergency, patient
Airport : plane, fly, travel, gate, luggage
Movie theater : film, screen, popcorn, watch, seats
Prison : jail, criminal, bars, cell, guard
Museum : art, paintings, exhibit, history, visit
Swimming pool : water, dive, chlorine, summer, lifeguard
Egypt : pyramids, pharaoh, Nile, mummy, desert
New York : city, Statue of Liberty, Manhattan, taxi, Big Apple
Japan : Tokyo, sushi, Asia, samurai, anime
Venice : gondola, canal, Italy, water, boats
Hollywood : movies, stars, Los Angeles, sign, famous
Castle : king, queen, knight, tower, moat
Lighthouse : sea, ships, tower, coast, beam
Cemetery : dead, graves, buried, tombstone, funeral
Campground : tent, fire, marshmallows, outdoors, sleeping bag
Subway : train, underground, station, New York, sandwich
Ski resort : snow, mountain, winter, slope, lift
Library : books, read, quiet, borrow, shelves
Zoo : animals, cage, lion, visit, kids
Las Vegas : casino, gambling, Nevada, Elvis, desert
Amusement park : roller coaster, rides, fun, Disney, tickets
London : England, Big Ben, queen, bus, Thames
Passport : travel, border, country, photo, stamp
Cruise ship : boat, ocean, vacation, captain, deck
Desert island : alone, palm tree, shipwreck, stranded, coconut
Highway : cars, fast, drive, road, exit
Pharmacy : medicine, drugs, prescription, pills, sick
Hawaii : island, volcano, surf, Pacific, aloha` } },
    { key: 'work', icon: '⚽', label: 'Métiers et sports', cards: { fr: `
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
Bricolage : marteau, réparer, outils, perceuse, dimanche`, en: `
Firefighter : hose, truck, red, siren, burn
Baker : bread, oven, flour, cake, dough
Dentist : teeth, cavity, mouth, drill, pain
Astronaut : space, rocket, moon, NASA, planet
Magician : rabbit, hat, trick, wand, cards
Police officer : arrest, thief, handcuffs, badge, uniform
Teacher : school, student, class, learn, homework
Clown : circus, red nose, funny, makeup, scary
Spy : secret, James Bond, agent, mission, undercover
Farmer : tractor, cow, field, crops, barn
Pilot : plane, fly, cockpit, captain, airport
Referee : whistle, game, rules, card, stripes
Soccer : ball, goal, kick, Messi, World Cup
Tennis : racket, ball, net, Wimbledon, court
Basketball : hoop, dunk, NBA, Jordan, dribble
Judo : belt, Japan, martial art, throw, mat
Baseball : bat, pitcher, home run, glove, diamond
Cycling : bike, wheels, Tour de France, helmet, pedal
Golf : club, hole, green, Tiger Woods, tee
Boxing : gloves, ring, punch, fight, knockout
Marathon : run, long, miles, race, twenty-six
Olympics : medal, rings, torch, sports, four years
Rock climbing : wall, rope, mountain, up, harness
Surfing : wave, board, ocean, beach, stand
Yoga : pose, stretch, mat, breathe, relax
Dancing : music, move, ballet, club, steps
Chess : king, queen, board, checkmate, pawn
Karaoke : sing, microphone, lyrics, bar, song
Skydiving : parachute, plane, jump, fall, air
Bowling : pins, strike, ball, alley, shoes` } },
    { key: 'pop', icon: '🌟', label: 'Pop culture', cards: { fr: `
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
Koh-Lanta : aventurier, île, poteaux, Denis Brogniart, totem`, en: `
Harry Potter : wizard, glasses, Hogwarts, wand, scar
Titanic : ship, iceberg, sink, DiCaprio, movie
Superman : cape, Clark Kent, fly, Krypton, hero
Napoleon : emperor, France, short, Waterloo, hat
Santa Claus : presents, red, beard, reindeer, Christmas
Batman : Robin, Gotham, Joker, cave, hero
Mickey Mouse : Disney, ears, Minnie, cartoon, Donald
Super Mario : plumber, Nintendo, mustache, mushroom, Luigi
Pikachu : Pokémon, yellow, Ash, electric, thunder
Star Wars : Darth Vader, lightsaber, space, Yoda, Force
James Bond : spy, 007, agent, martini, British
Elvis Presley : king, rock and roll, Graceland, singer, hips
Taylor Swift : singer, Eras Tour, country, blonde, album
Mona Lisa : painting, Louvre, Leonardo da Vinci, smile, Paris
Cleopatra : Egypt, queen, Caesar, pharaoh, snake
Cinderella : slipper, midnight, ball, pumpkin, princess
Pinocchio : nose, lie, wood, Geppetto, puppet
Dracula : vampire, blood, fangs, Transylvania, bite
Barbie : doll, Ken, pink, blonde, toy
Lego : bricks, build, toy, step, Denmark
Netflix : series, movie, watch, subscription, streaming
Instagram : photo, social media, stories, followers, influencer
Michael Jackson : Thriller, moonwalk, king of pop, glove, singer
Beyoncé : singer, Jay-Z, Destiny’s Child, Single Ladies, queen
Frozen : Elsa, Disney, Olaf, Let It Go, ice
The Simpsons : Homer, Bart, yellow, cartoon, Springfield
Shrek : ogre, green, donkey, swamp, Fiona
Sherlock Holmes : detective, Watson, pipe, London, mystery
Friends : Rachel, Ross, sitcom, Central Perk, New York
Spider-Man : web, Peter Parker, Marvel, climb, hero` } },
  ];
  const LANGS = ['fr', 'en'];
  const MIX = { key: 'mix', icon: '🔀', label: 'Tout mélanger' };

  const parse = text => text.trim().split('\n').map(line => {
    const at = line.indexOf(' : ');
    return { word: line.slice(0, at), forbidden: line.slice(at + 3).split(', ') };
  });
  for (const d of DECKS) for (const lang of LANGS) d.cards[lang] = parse(d.cards[lang]);

  const getDeck = key => key === MIX.key ? MIX : DECKS.find(d => d.key === key);
  const cardsOf = (key, lang) =>
    key === MIX.key ? DECKS.flatMap(d => d.cards[lang]) : getDeck(key).cards[lang];

  const POINTS = { found: 1, pass: 0, forbidden: -1 };
  const scoreOf = results => results.reduce((sum, r) => sum + POINTS[r.kind], 0);

  const ForbiddenEngine = { DECKS, MIX, LANGS, getDeck, cardsOf, scoreOf };

  if (typeof self !== 'undefined') self.ForbiddenEngine = ForbiddenEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = ForbiddenEngine;
})();
