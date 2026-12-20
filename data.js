// Listes de l'application Inventaire CS Grisolles.
// Chaque point = [identifiant, libellé]. L'identifiant ne doit JAMAIS changer ni être réutilisé :
// c'est lui qui relie les saisies enregistrées au point. Pour un nouveau point, prendre un
// identifiant neuf (ex. "n1", "n2"…). On peut librement changer l'ordre ou le libellé.
// Un libellé qui commence par « = » demande une valeur (ex. kilométrage).
var DEF={
"VSAV":{
  "Mécanique":[
    ["p0", "Gyrophare"],
    ["p1", "2 tons"],
    ["p2", "Éclairage de zone"],
    ["p3", "Feux de position"],
    ["p4", "Feux de croisement"],
    ["p5", "Feux de route"],
    ["p6", "Antibrouillard AV - AR"],
    ["p7", "Clignotants"],
    ["p8", "Feux de recul"],
    ["p9", "Feux stop"],
    ["p10", "Projecteur AR"],
    ["p11", "Niveau de carburant"],
    ["p12", "Niveau AdBlue"]
  ],
  "Pneus, freins et documents":[
    ["p158", "Niveau de liquide de refroidissement"],
    ["p159", "Niveau de liquide de frein"],
    ["p160", "Niveau de lave-glace"],
    ["p161", "État et pression des pneumatiques"],
    ["p162", "Essai des freins"],
    ["p163", "Contrôle technique en cours de validité"],
    ["p164", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Contrôles mécaniques":[
    ["p165", "Date de vidange à jour (voir étiquette)"],
    ["p166", "État de propreté extérieur et intérieur"],
    ["p167", "Contrôle de la direction"],
    ["p168", "Fuites ou taches"]
  ],
  "Cabine":[
    ["p13", "1 GHV CA"],
    ["p14", "1 GHV EQ"],
    ["p15", "1 Lampe"],
    ["p16", "1 Cahier fiche bilan"],
    ["p17", "1 Porte-document bleu"],
    ["p18", "1 Carte carburant"],
    ["p19", "1 Télépéage"],
    ["p20", "1 Clés autoroute"],
    ["p21", "1 Télécommande portail CS"],
    ["p22", "1 Cahier de suivi désinfection"],
    ["p23", "1 Boîte de gants L"],
    ["p24", "1 Boîte de gants XL"]
  ],
  "Porte latérale gauche":[
    ["p25", "2 Cales de roue"],
    ["p26", "1 Triangle de signalisation"],
    ["p27", "1 Jeu de chaînes neige"],
    ["p28", "1 Mallette protection airbag"],
    ["p29", "1 Mallette SINUS - NOVI"],
    ["p30", "1 Flash de signalisation"],
    ["p31", "1 Paire de gants de travail"],
    ["p32", "1 Extincteur 9 kg poudre"],
    ["p33", "6 Bouteilles d’eau 50 cl"],
    ["p34", "1 Bouteille oxygène 5 L"],
    ["p35", "1 Bouteille oxygène 15 L"],
    ["p36", "Sondes trachéales CH8 / CH9 / CH10"]
  ],
  "Porte latérale AV droite":[
    ["p37", "1 OFD"],
    ["p38", "1 Coupe-ceinture"],
    ["p39", "1 Brise-vitre"],
    ["p40", "1 Rouleau sac DASRI + 1 sac déchets ménagers"],
    ["p41", "1 MID pédiatrique"],
    ["p42", "1 Sac colliers SOBER - 5 tailles"],
    ["p43", "1 Aspirateur à mucosités + chargeur"],
    ["p44", "1 Sac de premiers secours (voir fiche d’inventaire)"],
    ["p45", "1 Sac d’oxygénothérapie (voir fiche d’inventaire)"],
    ["p46", "1 Poubelle + 1 Poubelle DASRI vide et propre"]
  ],
  "Porte latérale AR droite":[
    ["p47", "1 Sangle araignée + immobilisateur de tête"],
    ["p48", "1 Jeu de sangles de brancardage"],
    ["p49", "1 MID"],
    ["p50", "1 Chaise portoir"],
    ["p51", "1 Pompe à dépression"],
    ["p52", "1 Sac d’attelles de membre - petit / moyen / grand modèle"],
    ["p53", "1 ACT"]
  ],
  "Cellule – Coffre dessus cabine":[
    ["p54", "1 Lot de masques FFP2"],
    ["p55", "3 Lunettes de protection"],
    ["p56", "3 Tenues à risque biologique avec surchaussures"]
  ],
  "Cellule – Tiroir rouge centre":[
    ["p57", "2 Rouleaux de sparadrap"],
    ["p58", "2 Dakin - si ouvert, inscrire la date - DATE À CONTRÔLER"],
    ["p59", "1 Paquet de compresses non stériles"],
    ["p60", "5 Paquets de compresses stériles"],
    ["p61", "2 Bandes coton 5 / 10 / 15 cm"],
    ["p62", "5 Auto-piqueurs glycémie"],
    ["p63", "5 Unidoses de NaCl - DATE À CONTRÔLER"],
    ["p64", "5 Masques chirurgicaux"]
  ],
  "Cellule – Tiroir bleu centre":[
    ["p65", "2 Pansements absorbants - 10/10"],
    ["p66", "2 Pansements absorbants - 10/20"],
    ["p67", "2 Pansements absorbants - 20/20"],
    ["p68", "2 Pansements Opsite"],
    ["p69", "1 Compresse brûlure petit modèle - DATE À CONTRÔLER"],
    ["p70", "1 Compresse brûlure moyen modèle - DATE À CONTRÔLER"]
  ],
  "Cellule – Tiroir vert centre":[
    ["p71", "Tubulure pour aspirateur à mucosités"],
    ["p72", "Canule d’aspiration buccale"]
  ],
  "Cellule – Tiroir jaune centre":[
    ["p73", "2 Haricots jetables"],
    ["p74", "2 Poches vomitoires jetables"],
    ["p75", "1 Désodorisant"],
    ["p76", "1 Spray désinfectant surface"],
    ["p77", "1 Paquet de carrés d’essuyage"]
  ],
  "Cellule – Tiroir blanc vertical":[
    ["p78", "Portoir souple"]
  ],
  "Cellule – Tiroir côté gauche":[
    ["p79", "Kit AEV (tiroir ROUGE)"],
    ["p80", "Kit Section de membre (tiroir ROUGE)"],
    ["p81", "Kit Accouchement (tiroir BLEU)"],
    ["p82", "Kit Voie veineuse (tiroir VERT)"],
    ["p83", "Kit Soluté NaCl + Glucose (tiroir JAUNE)"],
    ["p84", "Urinal homme usage unique (tiroir ORANGE)"]
  ],
  "Cellule – Coffre haut latéral gauche":[
    ["p85", "4 Draps"],
    ["p86", "2 Pompy"],
    ["p87", "1 Collier cervical réglable adulte"],
    ["p88", "1 Collier cervical réglable enfant"]
  ],
  "Cellule – Coffre haut latéral droit":[
    ["p89", "1 Kit BAVU adulte"],
    ["p90", "1 Kit BAVU pédiatrique"],
    ["p91", "1 Masque oxygène HC adulte"],
    ["p92", "1 Masque oxygène HC pédiatrique"],
    ["p93", "1 Lunette oxygène adulte"],
    ["p94", "1 Filtre BAVU"]
  ],
  "Cellule – Volume central":[
    ["p95", "4 Boîtes de gants S / M / L / XL"],
    ["p96", "1 GHV EQ"],
    ["p97", "1 GHV Apprenant"],
    ["p98", "1 Collecteur aiguilles DASRI"],
    ["p99", "1 Brancard cuillère"],
    ["p100", "1 Porte-brancard + brancard + drap"],
    ["p101", "1 Plan dur avec support de tête"],
    ["p102", "1 Couverture"],
    ["p103", "1 Gel hydroalcoolique"],
    ["p104", "1 Touch7 multi-paramètres"],
    ["p105", "1 Sac MEOPA"]
  ],
  "Sac 2 en 1 – Poche latérale gauche (adulte)":[
    ["p106", "1 Collier cervical réglable UU adulte"],
    ["p107", "2 Lunettes oxygène adulte"],
    ["p108", "2 Masques à oxygène haute concentration adulte"],
    ["p109", "1 Nébuliseur aérosol adulte"],
    ["p110", "1 Sonde d’aspiration CH 12 (blanche) - DATE À CONTRÔLER"],
    ["p111", "1 Sonde d’aspiration CH 14 (verte) - DATE À CONTRÔLER"],
    ["p112", "1 Sonde d’aspiration CH 18 (rouge) - DATE À CONTRÔLER"]
  ],
  "Sac 2 en 1 – Poche latérale droite (pédiatrie)":[
    ["p113", "1 Collier cervical réglable UU enfant"],
    ["p114", "2 Masques à oxygène haute concentration enfant"],
    ["p115", "1 Nébuliseur aérosol enfant"],
    ["p116", "1 Sonde d’aspiration trachéale CH 8 - DATE À CONTRÔLER"],
    ["p117", "1 Sonde d’aspiration trachéale CH 10 - DATE À CONTRÔLER"]
  ],
  "Sac 2 en 1 – Pochette bilan aimantée":[
    ["p118", "1 Lot de masques chirurgicaux 3 plis + FFP2"],
    ["p119", "1 Lunettes de protection (réutilisables, ne pas jeter)"],
    ["p120", "1 Sac DASRI jaune 15 litres"],
    ["p121", "1 Gel hydroalcoolique 100 ml - DATE À CONTRÔLER"],
    ["p122", "1 Lecteur de glycémie"],
    ["p123", "10 Autopiqueurs UU glycémie - DATE À CONTRÔLER"],
    ["p124", "1 Boîte de bandelettes glycémie - DATE À CONTRÔLER"],
    ["p125", "2 Dosettes NaCl (rinçage si nécessaire) - DATE À CONTRÔLER"],
    ["p126", "4 Glucose 30 % pour resucrage (ne pas stocker dans la pochette du lecteur) - DATE À CONTRÔLER"],
    ["p127", "1 Thermomètre auriculaire"],
    ["p128", "1 Boîte de protections thermomètre auriculaire"]
  ],
  "Sac 2 en 1 – Panneau intérieur":[
    ["p129", "2 Compresses brûlures PM - DATE À CONTRÔLER"],
    ["p130", "2 Compresses brûlures MM - DATE À CONTRÔLER"],
    ["p131", "2 Champs stériles 75x90 - DATE À CONTRÔLER"],
    ["p132", "1 Ciseau de dégagement"]
  ],
  "Sac 2 en 1 – Pochette rouge (hémorragie)":[
    ["p133", "2 Coussins compressifs d’urgence - DATE À CONTRÔLER"],
    ["p134", "2 Garrots tourniquets"],
    ["p135", "2 Pansements absorbants stériles PM - DATE À CONTRÔLER"],
    ["p136", "2 Pansements absorbants stériles MM - DATE À CONTRÔLER"],
    ["p137", "2 Pansements absorbants stériles GM - DATE À CONTRÔLER"]
  ],
  "Sac 2 en 1 – Pochette verte (pansement)":[
    ["p138", "2 Couvertures de survie"],
    ["p139", "2 Écharpes triangulaires jetables"],
    ["p140", "2 Bandes extensibles coton 10 cm"],
    ["p141", "2 Bandes extensibles coton 15 cm"],
    ["p142", "2 Bandes extensibles coton 5 cm"],
    ["p143", "5 Compresses stériles (sachet/5) - DATE À CONTRÔLER"],
    ["p144", "1 Dakin 60 ml - DATE À CONTRÔLER"],
    ["p145", "1 Rasoir jetable"],
    ["p146", "1 Ciseaux universels Jesco"],
    ["p147", "3 Dosettes NaCl (rinçage / nettoyage) - DATE À CONTRÔLER"],
    ["p148", "2 Pansements Opsite / Tegaderm imperméables - DATE À CONTRÔLER"],
    ["p149", "2 Sparadraps"]
  ],
  "Sac 2 en 1 – Poche bleue (ventilation adulte)":[
    ["p150", "1 BAVU UU adulte (plié, ensaché) et ses 2 masques - DATE À CONTRÔLER"],
    ["p151", "1 Filtre antibactérien UU - DATE À CONTRÔLER"],
    ["p152", "1 Canule de Guedel n° 2"],
    ["p153", "1 Canule de Guedel n° 3"],
    ["p154", "1 Canule de Guedel n° 4"]
  ],
  "Sac 2 en 1 – Poche jaune (réanimation pédiatrique)":[
    ["p155", "1 BAVU usage unique enfant + masques - DATE À CONTRÔLER"],
    ["p156", "1 Canule de Guedel n° 0"],
    ["p157", "1 Canule de Guedel n° 1"]
  ]
},
"VLU":{
  "Mécanique":[
    ["p0", "Gyrophare"],
    ["p1", "Deux tons"],
    ["p2", "Feux de position"],
    ["p3", "Feux de croisement"],
    ["p4", "Feux de route"],
    ["p5", "Antibrouillard AV - AR"],
    ["p6", "Clignotants"],
    ["p7", "Feux stop"],
    ["p8", "Feux de recul"],
    ["p9", "Niveau de carburant"],
    ["p10", "État des pneumatiques"]
  ],
  "Contrôles mécaniques":[
    ["p29", "Pression des pneumatiques"],
    ["p30", "Niveau de liquide de refroidissement"],
    ["p31", "Niveau de lave-glace"],
    ["p32", "Niveau de liquide de frein"],
    ["p33", "Niveau d’huile"],
    ["p34", "Niveau d’assistance de direction"],
    ["p35", "Date de vidange à jour (voir étiquette)"],
    ["p36", "État de propreté extérieur et intérieur"],
    ["p37", "Contrôle de la direction"],
    ["p38", "Fuites ou taches"]
  ],
  "Documents":[
    ["p27", "Contrôle technique en cours de validité"],
    ["p28", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Habitacle véhicule":[
    ["p11", "Carte carburant"],
    ["p12", "Clé autoroute"],
    ["p13", "1 GHV EQ"],
    ["p14", "1 GHV CA"],
    ["p15", "1 GHV CDG"],
    ["p16", "1 Télécommande portail"],
    ["p17", "1 Kit de premiers secours"],
    ["p18", "1 Boîte de gants taille L"],
    ["p19", "1 Boîte de gants taille XL"],
    ["p20", "Badge autoroute"],
    ["p21", "Lot de bord avec assurance et constat"]
  ],
  "Coffre véhicule":[
    ["p22", "1 Glacière avec chargeur"],
    ["p23", "1 OFD"],
    ["p24", "1 Paire de gants de feu"],
    ["p25", "1 Triangle de signalisation"],
    ["p26", "1 Extincteur poudre 2 kg"]
  ]
},
"VTU":{
  "Mécanique":[
    ["p0", "Gyrophare"],
    ["p1", "Deux tons"],
    ["p2", "Feux de position"],
    ["p3", "Feux de croisement"],
    ["p4", "Feux de route"],
    ["p5", "Clignotants"],
    ["p6", "Feux stop"],
    ["p7", "Feux de recul"],
    ["p8", "Niveau de carburant"],
    ["p9", "État des pneumatiques"]
  ],
  "Contrôles mécaniques":[
    ["p38", "Pression des pneumatiques"],
    ["p39", "Niveau de liquide de refroidissement"],
    ["p40", "Niveau de lave-glace"],
    ["p41", "Niveau de liquide de frein"],
    ["p42", "Niveau d’huile"],
    ["p43", "Niveau d’assistance de direction"],
    ["p44", "Date de vidange à jour (voir étiquette)"],
    ["p45", "État de propreté extérieur et intérieur"],
    ["p46", "Contrôle de la direction"],
    ["p47", "Fuites ou taches"]
  ],
  "Documents":[
    ["p36", "Contrôle technique en cours de validité"],
    ["p37", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Cabine véhicule":[
    ["p10", "1 GHV CA"],
    ["p11", "2 GHV EQ"],
    ["p12", "1 GHV CDG"],
    ["p13", "Carte carburant"],
    ["p14", "1 Kit de premiers secours"],
    ["p15", "1 Boîte de gants taille L"],
    ["p16", "1 Boîte de gants taille XL"],
    ["p17", "Badge autoroute"],
    ["p18", "Lot de bord avec assurance et constat"]
  ],
  "Arrière véhicule":[
    ["p19", "12 Cônes de Lubeck"],
    ["p20", "1 OFD"],
    ["p21", "1 Pied de biche"],
    ["p22", "1 Pelle"],
    ["p23", "1 Balai de cantonnier"],
    ["p24", "1 Pioche"],
    ["p25", "1 Grappin"],
    ["p26", "1 Masse"],
    ["p27", "2 Raclettes"],
    ["p28", "1 Caisse à outils"],
    ["p29", "1 Lot de protection contre les chutes"],
    ["p30", "1 Cordage"],
    ["p31", "1 Commande"],
    ["p32", "1 Extincteur poudre 9 kg"],
    ["p33", "1 Roue de secours"],
    ["p34", "1 Manivelle porte-échelle"]
  ],
  "Toit du véhicule":[
    ["p35", "Échelle à coulisse"]
  ]
},
"FPTSR":{
  "Mécanique":[
    ["p0", "=Kilométrage"],
    ["p1", "=Nombre d’heures pompe"],
    ["p2", "Niveau de carburant"],
    ["p3", "Niveau de liquide de refroidissement"],
    ["p4", "Pression d’air (freinage à air, pas de liquide de frein)"],
    ["p5", "Niveau de lave-glace"],
    ["p6", "Niveau d’AdBlue"],
    ["p7", "État et pression des pneumatiques"],
    ["p8", "Gyrophare"],
    ["p9", "2 tons"],
    ["p10", "Éclairage du mât + gyrophare orange"],
    ["p11", "Éclairage de zone"],
    ["p12", "Projecteur AV"],
    ["p13", "Projecteur AR"],
    ["p14", "Clignotants"],
    ["p15", "Feux de position"],
    ["p16", "Feux de croisement"],
    ["p17", "Feux de route"],
    ["p18", "Feux de gabarit"],
    ["p19", "Feux de recul"],
    ["p20", "Feux de stop"],
    ["p21", "Feux antibrouillards"]
  ],
  "Contrôles mécaniques":[
    ["p171", "Niveau d’huile"],
    ["p172", "État des lames de ressorts"],
    ["p173", "Fonctionnement des freins : service, secours, parc"],
    ["p174", "Fuites ou taches"],
    ["p175", "Avertisseur sonore et corne de brume"],
    ["p176", "Fonctionnement des sièges"],
    ["p177", "Dates et état des extincteurs"],
    ["p178", "État des silentblocs et fixation châssis"],
    ["p179", "Date de vidange à jour (voir étiquette)"],
    ["p180", "État de propreté extérieur et intérieur"],
    ["p181", "Contrôle de la direction"]
  ],
  "Documents":[
    ["p169", "Contrôle technique en cours de validité"],
    ["p170", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Cabine avant":[
    ["p22", "2 GHV (dont 1 CA)"],
    ["p23", "1 Détecteur multigaz + chargeur"],
    ["p24", "1 Caméra thermique + chargeur"],
    ["p25", "1 OFD"],
    ["p26", "1 Kit fuite de gaz"],
    ["p27", "1 Carnet RCH"],
    ["p28", "1 Carte carburant"],
    ["p29", "1 Clé autoroute"],
    ["p30", "1 Dossier opérationnel / fiche réflexe"],
    ["p31", "1 Clé gaz"],
    ["p32", "1 Clés ascenseur"]
  ],
  "Cabine arrière":[
    ["p33", "6 Dossards ARI"],
    ["p34", "2 Cagoules d’évacuation"],
    ["p35", "2 Anneaux d’amarrage"],
    ["p36", "6 Pièces faciales"],
    ["p37", "4 Bouteilles de réserve"],
    ["p38", "2 Commandes en sac"],
    ["p39", "4 Lampes portatives"],
    ["p40", "1 Lot de bord avec cric"],
    ["p41", "4 GHV EQ"],
    ["p42", "1 Sac oxygénothérapie + DSA"],
    ["p43", "1 Sac tableau contrôleur"],
    ["p44", "2 Packs de bouteilles d’eau"],
    ["p45", "1 Paire de gants de feu"],
    ["p46", "1 Cagoule de feu"],
    ["p47", "1 Boîte effets personnels"],
    ["p48", "1 Manomètre"]
  ],
  "Compartiment gauche côté cabine":[
    ["p49", "1 Lot feu de cheminée"],
    ["p50", "1 Bâche de protection"],
    ["p51", "2 Trépieds + 3 projecteurs"],
    ["p52", "3 Tourets rallonges"],
    ["p53", "1 Division d’attaque"],
    ["p54", "4 Tuyaux 70 - 20 m pré-connectés"],
    ["p55", "1 Tuyau 45 - 20 m en O + LDV"],
    ["p56", "3 Tuyaux 45 - 20 m roulés en Z"],
    ["p57", "1 Halligan Tool"],
    ["p58", "1 Moto-ventilateur"],
    ["p59", "4 DFT"],
    ["p60", "1 Pelle"],
    ["p61", "1 Masse"],
    ["p62", "1 Grappin"],
    ["p63", "1 Pince monseigneur"],
    ["p64", "1 Scie à métaux"],
    ["p65", "2 Scies à bois"],
    ["p66", "1 Balai de cantonnier"],
    ["p67", "1 Merlin"],
    ["p68", "1 Pioche"],
    ["p69", "1 Bidon 10 L d’essence"],
    ["p70", "1 Pied de biche"],
    ["p71", "1 Serpe"],
    ["p72", "1 Caisse décontamination"]
  ],
  "Compartiment gauche centre":[
    ["p73", "2 LSPCC n° 37 et n° 38"],
    ["p74", "1 Cordage"],
    ["p75", "2 Sacs ligne guide"],
    ["p76", "1 Clé de barrage"],
    ["p77", "6 Tuyaux 70 - 20 m"],
    ["p78", "6 Tuyaux 45 - 20 m"]
  ],
  "Compartiment gauche arrière":[
    ["p79", "1 Coude 70"],
    ["p80", "1 Bouchon 65"],
    ["p81", "1 Raccord 65 - agricole"],
    ["p82", "1 Étrangleur"],
    ["p83", "1 Raccord de réduction GFR mâle / DSP 40"],
    ["p84", "1 Raccord de réduction GFR femelle / DSP 40"],
    ["p85", "1 Raccord de réduction DSP 40 / DSP 75"],
    ["p86", "1 Raccord de réduction DSP 65 / DSP 100"],
    ["p87", "1 Injecteur proportionneur"],
    ["p88", "1 Caisse absorbant"],
    ["p89", "1 LDV 1000 + coude"],
    ["p90", "2 LDV 500"],
    ["p91", "1 Cône mousse"],
    ["p92", "1 Adaptateur poly-mousse"],
    ["p93", "1 Crépine + flotteur"],
    ["p94", "1 Division d’attaque"],
    ["p95", "1 Division 100 / 2x65"],
    ["p96", "1 Retenue"],
    ["p97", "1 Collecteur d’alimentation"],
    ["p98", "1 Clé de poteau"],
    ["p99", "1 Tuyau 70 - 10 m"],
    ["p100", "1 Tuyau 110 - 10 m"],
    ["p101", "1 Cale de roue"]
  ],
  "Compartiment droit côté cabine":[
    ["p102", "1 Vérin grand modèle"],
    ["p103", "1 Vérin petit modèle"],
    ["p104", "1 Cisaille"],
    ["p105", "1 Écarteur"],
    ["p106", "1 Miroir"],
    ["p107", "1 Scie à pare-brise"],
    ["p108", "2 Panneaux de signalisation"],
    ["p109", "1 Sac étai à sangle"],
    ["p110", "1 Sac de sangle"],
    ["p111", "1 Caisse protection airbag"],
    ["p112", "1 Caisse matériel écarteur"],
    ["p113", "1 Groupe hydraulique"],
    ["p114", "1 Flexible hydraulique orange"],
    ["p115", "1 Flexible hydraulique bleu"],
    ["p116", "1 Caisse coupe-pédale"],
    ["p117", "1 Sabot de renvoi"],
    ["p118", "4 Cales escalier"]
  ],
  "Compartiment droit centre":[
    ["p119", "1 Caisse lot de tronçonnage"],
    ["p120", "1 Bidon pour tronçonneuse"],
    ["p121", "1 Tronçonneuse"],
    ["p122", "1 Disqueuse"],
    ["p123", "1 Caisse protection de coupe"],
    ["p124", "1 Caisse cales Lego"],
    ["p125", "3 Coussins de levage"],
    ["p126", "3 Protections de coussin"],
    ["p127", "2 Cales bois pour coussin"],
    ["p128", "1 Bouteille ARI et manomètre"],
    ["p129", "1 Caisse coussin de levage"],
    ["p130", "1 Caisse petit matériel"]
  ],
  "Compartiment droit arrière":[
    ["p131", "1 Tire-fort"],
    ["p132", "1 Câble tire-fort"],
    ["p133", "1 Caisse matériel tire-fort"],
    ["p134", "1 Cale de roue"],
    ["p135", "7 Cônes de Lubeck"],
    ["p136", "2 Extincteurs poudre 9 kg"],
    ["p137", "1 Extincteur CO2 5 kg"],
    ["p138", "Essai du mât"]
  ],
  "Arrière du véhicule":[
    ["p139", "4 Tuyaux d’aspiration 110"],
    ["p140", "2 Tuyaux 22 - 40 m"],
    ["p141", "1 LDV 150"],
    ["p142", "1 Clé fédérale"],
    ["p143", "2 Dévidoirs mobiles"],
    ["p144", "10 Tuyaux de 70 - 40 m"],
    ["p145", "1 Manivelle de secours LDT"],
    ["p146", "2 Clés de raccord"]
  ],
  "Coffre de toit":[
    ["p147", "2 Cales plateaux bois"],
    ["p148", "2 Étais de maçon"],
    ["p149", "1 Seau en métal"],
    ["p150", "2 Madriers bois"],
    ["p151", "1 Gaffe"],
    ["p152", "1 Canne de remplissage"],
    ["p153", "1 Tube PVC avec 5 cannes"],
    ["p154", "1 Croissant à élaguer"],
    ["p155", "1 Cale cabine"],
    ["p156", "1 Balai de cantonnier"]
  ],
  "Toit":[
    ["p157", "1 Échelle à coulisse"],
    ["p158", "1 Échelle à crochets"]
  ],
  "Pompe":[
    ["p159", "Niveau tonne à eau"],
    ["p160", "Niveau émulseur"],
    ["p161", "Essai de pompe"],
    ["p162", "Manipulation des vannes"]
  ],
  "Fonctionnement matériel":[
    ["p163", "Essai de l’écarteur"],
    ["p164", "Essai des cisailles"],
    ["p165", "Essai du vérin GM"],
    ["p166", "Essai du vérin PM"],
    ["p167", "Essai tronçonneuse"],
    ["p168", "Essai disqueuse thermique"]
  ]
},
"CCFM":{
  "Mécanique":[
    ["p0", "Gyrophare"],
    ["p1", "Deux tons"],
    ["p2", "Feux de position"],
    ["p3", "Feux de croisement"],
    ["p4", "Feux de route"],
    ["p5", "Feux de gabarit"],
    ["p6", "Antibrouillard AV - AR"],
    ["p7", "Clignotants"],
    ["p8", "Feux stop"],
    ["p9", "Feux de recul"],
    ["p10", "Projecteur AR"],
    ["p11", "Éclairage de zone"],
    ["p12", "État du treuil"],
    ["p13", "État des pneumatiques"],
    ["p14", "Niveau de carburant"]
  ],
  "Contrôles mécaniques":[
    ["p69", "Pression d’air et fonctionnement des 3 freins : service, secours, parc"],
    ["p70", "Niveau d’assistance de direction"],
    ["p71", "Niveau d’huile"],
    ["p72", "Blocage de la boîte de transfert (si code 2)"],
    ["p73", "Blocage des ponts AV et AR (si code 2)"],
    ["p74", "Petite vitesse (si code 2)"],
    ["p75", "Contrôle direction, ponts et suspension"],
    ["p76", "Fonctionnement de l’assistance de direction"],
    ["p77", "État des silentblocs et fixation châssis"],
    ["p78", "État et fonctionnement des sièges"],
    ["p79", "Avertisseur sonore"],
    ["p80", "Date de vidange à jour (voir étiquette)"],
    ["p81", "État de propreté extérieur et intérieur"],
    ["p82", "Fuites ou taches"]
  ],
  "Documents":[
    ["p67", "Contrôle technique en cours de validité"],
    ["p68", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Pompe":[
    ["p83", "Essai de pompe"],
    ["p84", "Manipulation des vannes"],
    ["p85", "Essai de l’auto-protection"]
  ],
  "Cabine véhicule":[
    ["p15", "4 Casques F2 avec housse"],
    ["p16", "4 GHV (dont 1 CA)"],
    ["p17", "1 Bouteille ARI 300 b"],
    ["p18", "5 Demi-masques"],
    ["p19", "1 Télécommande treuil"],
    ["p20", "1 Lot de bord"],
    ["p21", "1 Boîtier télépéage"],
    ["p22", "1 Carte carburant"],
    ["p23", "1 Lot de bord avec assurance et constat"]
  ],
  "Caisson gauche":[
    ["p24", "1 Tuyau 70 - 10 m"],
    ["p25", "1 Clé fédérale"],
    ["p26", "1 Queue de paon 40"],
    ["p27", "1 Clé de raccord"],
    ["p28", "1 Division d’alimentation"],
    ["p29", "1 Division d’attaque"],
    ["p30", "1 Raccord de réduction 100/65"],
    ["p31", "1 Raccord de réduction 65/40"],
    ["p32", "1 Raccord de réduction 40/22 GFR mâle"],
    ["p33", "1 Raccord de réduction 40/22 GFR femelle"],
    ["p34", "1 LDV 500"]
  ],
  "Arrière véhicule":[
    ["p35", "LDT - Tuyaux semi-rigides 22 - 80 m"],
    ["p36", "1 LDV 150"],
    ["p37", "Dévidoir auxiliaire - 6 tuyaux de 45 - 20 m"],
    ["p38", "1 Vanne d’arrêt"],
    ["p39", "1 LDV 500"]
  ],
  "Caisson droit":[
    ["p40", "4 Tuyaux de 70 - 20 m"],
    ["p41", "1 Hydro-injecteur"],
    ["p42", "1 Crépine avec flotteur"],
    ["p43", "1 Cordage"],
    ["p44", "1 Commande en sac"],
    ["p45", "4 Ceinturons avec ponchos et masques de fuite"]
  ],
  "Toit du véhicule":[
    ["p46", "4 Tuyaux d’aspiration 110 - 2 m"],
    ["p47", "1 Clé de fontainier"],
    ["p48", "1 Balai de cantonnier"],
    ["p49", "Clés de portage 45 : 4 tuyaux 45 - 20 m + division 45 / 45 - 2x22"],
    ["p50", "Clés de portage 22 : 1 tuyau de 45 - 20 m + 4 tuyaux de 22 - 20 m + division 45 / 45 - 2x22 + 2 lances de 22"]
  ],
  "Coffre de toit":[
    ["p51", "1 Tronçonneuse"],
    ["p52", "1 Serpe"],
    ["p53", "1 Bidon mélange + huile de chaîne"],
    ["p54", "1 Pantalon de tronçonnage"],
    ["p55", "2 Seaux-pompes sac à dos"],
    ["p56", "1 Trépied avec rallonge"],
    ["p57", "2 Sangles 5 t"],
    ["p58", "2 Piquets d’ancrage"],
    ["p59", "1 Pelle"],
    ["p60", "1 Fourche"],
    ["p61", "1 Masse"],
    ["p62", "1 Pioche"],
    ["p63", "1 Merlin"],
    ["p64", "1 Extincteur poudre 9 kg"],
    ["p65", "4 Manilles"],
    ["p66", "2 Poulies"]
  ]
},
"CCGC":{
  "Mécanique":[
    ["p0", "=Kilométrage"],
    ["p1", "Niveau de carburant"],
    ["p2", "Niveau de liquide de refroidissement"],
    ["p3", "Pression d’air (freinage à air, pas de liquide de frein)"],
    ["p4", "Niveau de lave-glace"],
    ["p5", "État et pression des pneumatiques"],
    ["p6", "Gyrophare"],
    ["p7", "2 tons"],
    ["p8", "Projecteur AR"],
    ["p9", "Projecteur AV"],
    ["p10", "Clignotants"],
    ["p11", "Feux de position"],
    ["p12", "Feux de croisement"],
    ["p13", "Feux de route"],
    ["p14", "Feux de gabarit"],
    ["p15", "Feux de recul"],
    ["p16", "Feux de stop"],
    ["p17", "Feux antibrouillards"]
  ],
  "Contrôles mécaniques":[
    ["p55", "Fonctionnement des freins : service, secours, parc"],
    ["p56", "Avertisseur sonore"],
    ["p57", "État des pneus jumelés"],
    ["p58", "État des lames"],
    ["p59", "Fonctionnement de la suspension arrière"],
    ["p60", "État et fonctionnement des sièges"],
    ["p61", "État des silentblocs et fixation châssis"],
    ["p62", "Niveau d’huile"],
    ["p63", "Niveau d’assistance de direction"],
    ["p64", "Date de vidange à jour (voir étiquette)"],
    ["p65", "État de propreté extérieur et intérieur"],
    ["p66", "Contrôle de la direction"],
    ["p67", "Fuites ou taches"]
  ],
  "Documents":[
    ["p53", "Contrôle technique en cours de validité"],
    ["p54", "Assurance en cours de validité (attestation à bord)"]
  ],
  "Cabine":[
    ["p18", "1 GHV CA"],
    ["p19", "2 GHV EQ"],
    ["p20", "1 Clé autoroute"],
    ["p21", "1 Carte carburant"],
    ["p22", "1 Badge autoroute"],
    ["p23", "1 Projecteur"],
    ["p24", "1 Dossier OPS + fiche réflexe"]
  ],
  "Caissons gauche (x3)":[
    ["p25", "1 Piscine"],
    ["p26", "1 Extincteur poudre 9 kg"],
    ["p27", "1 Clé de poteau"],
    ["p28", "1 LDV 500"],
    ["p29", "1 Tuyau 70 - 10 m"],
    ["p30", "3 Tuyaux 70 - 20 m"],
    ["p31", "2 Tuyaux 45 - 20 m"],
    ["p32", "1 Clé fédérale"],
    ["p33", "1 Division d’alimentation"],
    ["p34", "1 Division 65 / 2x65"],
    ["p35", "1 Retenue"],
    ["p36", "1 Coude d’alimentation 65 Keyser"],
    ["p37", "1 Coude d’alimentation 65 / 65"],
    ["p38", "1 Raccord de réduction 65 / 40"],
    ["p39", "2 Bouchons 65"],
    ["p40", "1 MPF"]
  ],
  "Arrière de véhicule":[
    ["p41", "1 LDV 150"],
    ["p42", "2 Tuyaux semi-rigides de 22 - 20 m"]
  ],
  "Caisson droit (x3)":[
    ["p43", "1 Motopompe fixe"],
    ["p44", "1 Bidon 10 L SP95"],
    ["p45", "2 Polycoises"],
    ["p46", "1 Bouteille de remplissage"],
    ["p47", "1 MPF"],
    ["p48", "2 DFT en bois"],
    ["p49", "1 Piscine"],
    ["p50", "1 Jeu de chaînes neige"]
  ],
  "Pompe":[
    ["p51", "Essai de pompe"],
    ["p52", "Manipulation des vannes"]
  ]
},
"MPR":{
  "Mécanique":[
    ["p0", "État des pneumatiques"],
    ["p1", "Pression des pneumatiques"],
    ["p2", "État de l’attelage"]
  ],
  "Contrôles mécaniques":[
    ["p13", "État de la batterie et démarrage"],
    ["p14", "Niveau d’huile"],
    ["p15", "Niveau de carburant"]
  ],
  "Matériels":[
    ["p3", "5 Tuyaux d’aspiration 110 - 2 m"],
    ["p4", "1 Crépine avec flotteur"],
    ["p5", "1 Seau"],
    ["p6", "1 Commande"],
    ["p7", "1 Polycoise"],
    ["p8", "3 Clés de raccord"],
    ["p9", "1 Bidon SP95 20 L"],
    ["p10", "1 Jeu de câbles de démarrage"],
    ["p11", "2 Cales de roue"],
    ["p12", "1 Lance traditionnelle 65/18"]
  ]
},
"RMO":{
  "Mécanique":[
    ["p0", "État des pneumatiques"],
    ["p1", "Pression des pneumatiques"],
    ["p2", "État de l’attelage"]
  ],
  "Contrôles mécaniques":[
    ["p7", "Niveau d’émulseur"]
  ],
  "Matériels":[
    ["p3", "400 L d’émulseur"],
    ["p4", "1 Lance mousse de 40"],
    ["p5", "1 Lance à foisonnement 40"],
    ["p6", "2 Injecteurs proportionneurs"]
  ]
},
"ER":{
  "Mécanique":[
    ["p0", "État des pneumatiques"],
    ["p1", "Pression des pneumatiques"],
    ["p2", "État du treuil manuel"],
    ["p3", "État de la sangle de maintien de l’embarcation"]
  ],
  "Matériel embarcation":[
    ["p4", "1 Nourrice SP95 20 L"],
    ["p5", "5 Gilets de sauvetage adulte"],
    ["p6", "1 Gilet de sauvetage enfant"],
    ["p7", "1 Bouée de sauvetage"],
    ["p8", "1 Gaffe de mouillage"],
    ["p9", "2 Rames"],
    ["p10", "1 Ancre marine avec chaîne"],
    ["p11", "1 Commande"],
    ["p12", "1 Bidon étanche"],
    ["p13", "1 Extincteur poudre 2 kg"],
    ["p14", "2 Écopes"],
    ["p15", "2 Housses étanches pour radio"],
    ["p16", "1 Lampe"],
    ["p17", "1 Bidon d’huile moteur bateau"],
    ["p18", "1 Corne d’alerte"]
  ]
},
"LOTS VTU":{
  "N°1 Assèchement":[
    ["p0", "1 Aspirateur à eau"],
    ["p1", "1 Tuyau semi-rigide d’aspirateur"],
    ["p2", "1 Canne d’aspirateur + 3 embouts"],
    ["p3", "2 Raclettes"]
  ],
  "N°2 Épuisement électrique":[
    ["p4", "1 Pompe électrique immergeable"],
    ["p5", "2 Tuyaux 45 - 20 m"]
  ],
  "N°3 Épuisement thermique":[
    ["p6", "1 Motopompe thermique"],
    ["p7", "1 MPF"],
    ["p8", "2 Tuyaux 70 - 20 m"],
    ["p9", "2 Tuyaux d’aspiration 70"],
    ["p10", "2 Crépines 70"],
    ["p11", "1 Bidon SP95 5 L"]
  ],
  "N°4 Tronçonnage":[
    ["p12", "1 Tronçonneuse"],
    ["p13", "1 Bidon mélange / huile de chaîne"],
    ["p14", "2 Coins"],
    ["p15", "1 Serpette"],
    ["p16", "1 Casque antibruit + visière de protection"],
    ["p17", "1 Tenue de protection tronçonnage"],
    ["p18", "1 Paire de gants de travail"],
    ["p19", "1 Scie à bois"],
    ["p20", "1 Croissant d’élagueur"]
  ],
  "N°5 Éclairage":[
    ["p21", "1 Groupe électrogène"],
    ["p22", "1 Bidon SP95 10 L"],
    ["p23", "2 Tourets rallonges électriques"],
    ["p24", "6 Trépieds"],
    ["p25", "6 Projecteurs"]
  ],
  "N°6 Hyménoptères":[
    ["p26", "2 Combinaisons"],
    ["p27", "2 Casques"],
    ["p28", "2 Paires de gants"],
    ["p29", "2 Boîtes de lunettes de protection"],
    ["p30", "10 Masques jetables"],
    ["p31", "1 Pulvérisateur"],
    ["p32", "1 Bidon d’insecticide"],
    ["p33", "2 Sacs poubelle"]
  ],
  "N°7 Animalier":[
    ["p34", "1 Paire de gants de capture"],
    ["p35", "1 Filet de capture"],
    ["p36", "1 Licol cheval"],
    ["p37", "1 Housse mortuaire"],
    ["p38", "1 Sac poubelle"],
    ["p39", "1 Cordage"]
  ],
  "N°8 Bâchage et protection":[
    ["p40", "1 Marteau de charpentier"],
    ["p41", "1 Ceinture de charpentier"],
    ["p42", "1 Boîte de pointes"],
    ["p43", "1 Marteau"],
    ["p44", "1 Tenaille"],
    ["p45", "2 Burins"],
    ["p46", "1 Pied de biche"],
    ["p47", "1 Cutter"]
  ]
}
};
// Nombre de points d'origine par engin (sert aux anciens points ajoutés par l'administrateur).
var BASE={"VSAV": 169, "VLU": 39, "VTU": 48, "FPTSR": 182, "CCFM": 86, "CCGC": 68, "MPR": 16, "RMO": 8, "ER": 19, "LOTS VTU": 48};
var VD={"VSAV": "Renault Master TIB", "VLU": "Peugeot Partner · DB-996-KK", "VTU": "Renault Master · 3311-KW-82", "FPTSR": "Renault GIMAEX · FN-011-DT", "CCFM": "Renault M210 Sides · 7096-JS-82", "CCGC": "DAF · 1427-KG-82", "MPR": "Motopompe remorquable", "RMO": "Remorque mousse", "ER": "Embarcation de reconnaissance", "LOTS VTU": "Lots du VTU (8 caisses)"};
var PH={"MPR": "img/engin-mpr.jpg", "RMO": "img/engin-rmo.jpg", "ER": "img/engin-er.jpg", "LOTS VTU": "img/engin-lots-vtu.jpg", "VSAV": "img/engin-vsav.jpg", "VLU": "img/engin-vlu.jpg", "VTU": "img/engin-vtu.jpg", "CCFM": "img/engin-ccfm.jpg", "CCGC": "img/engin-ccgc.jpg", "FPTSR": "img/engin-fptsr.jpg"};
var PHS={"Sac 2 en 1": ["img/sac-2-en-1-1.jpg", "img/sac-2-en-1-2.jpg", "img/sac-2-en-1-3.jpg", "img/sac-2-en-1-4.jpg"]};
